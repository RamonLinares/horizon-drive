import { generateTerrainFields, shadeGround, TerrainSampler, type GroundJob, type TerrainFields } from '../world/Terrain';
import { designCircuit } from '../world/RoadNetwork';
import { setSessionCircuitId } from '../world/circuits';
import { generateAtlas, generateMask, generateSurface, type AtlasName, type AtlasPixels,
  type MaskName, type MaskPixels, type SurfaceName, type SurfacePixels } from './Textures';
import { generateZinc, type ZincPixels } from '../world/zinc';

export type TerrainBatch = { fields: TerrainFields; design: ReturnType<typeof designCircuit> };
export type TerrainJob = { id: string; detail: number; family: string };
export type DetailJob = { atlases: AtlasName[]; masks: [MaskName, number][]; zinc: number };
export type DetailBatch = { sprites: AtlasPixels[]; masks: MaskPixels[]; zinc: ZincPixels };
export type SurfaceJob = { surfaces: SurfaceName[] };
export type SurfaceBatch = [SurfaceName, SurfacePixels][];

// Cache one ungraded landscape (22 MiB at full detail). Production worker
// filenames are content-hashed, so a change to the generator invalidates it.
// Use fresh data in development, where module paths survive edits.
function openCache(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('horizon-drive-terrain', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('base');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Terrain cache blocked'));
  });
}

async function landscape({ id, detail, family }: TerrainJob): Promise<TerrainFields> {
  setSessionCircuitId(id);
  const key = `${location.pathname}:${detail}:${family}`;
  let db: IDBDatabase | undefined;
  if (import.meta.env.PROD) {
    try {
      db = await openCache();
      const stored = await new Promise<{ key: string; fields: TerrainFields } | undefined>((resolve, reject) => {
        const req = db!.transaction('base').objectStore('base').get('last');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (stored?.key === key) {
        db.close();
        return stored.fields;
      }
    } catch { /* Storage is optional, including in private browsing. */ }
  }
  const fields = generateTerrainFields(detail);
  if (db) {
    try {
      const tx = db.transaction('base', 'readwrite');
      tx.objectStore('base').put({ key, fields }, 'last');
      await new Promise<void>(resolve => {
        tx.oncomplete = tx.onabort = () => resolve();
      });
    } catch { /* A full disk must not prevent starting a race. */ }
    db.close();
  }
  return fields;
}

self.onmessage = async ({ data }: MessageEvent<TerrainJob | SurfaceJob | DetailJob | GroundJob>) => {
  try {
    if ('heights' in data) {
      const result = shadeGround(data);
      self.postMessage(result, { transfer: [result.data.buffer] });
    } else if ('atlases' in data) {
      const sprites = data.atlases.map(name => generateAtlas(name));
      const masks = data.masks.map(([name, size]) => generateMask(name, size));
      const zinc = generateZinc(data.zinc);
      const images = [...sprites.map(a => a.img), ...masks.map(m => m.img), ...Object.values(zinc)];
      self.postMessage({ sprites, masks, zinc }, { transfer: images.map(img => img.data.buffer) });
    } else if ('surfaces' in data) {
      const batch: SurfaceBatch = [];
      const buffers: Transferable[] = [];
      for (const name of data.surfaces) {
        const maps = generateSurface(name);
        batch.push([name, maps]);
        for (const img of [maps.albedo, maps.normal, maps.orm, maps.height]) {
          if (img) buffers.push(img.data.buffer);
        }
      }
      self.postMessage(batch, { transfer: buffers });
    } else {
      const fields = await landscape(data);
      const base = new TerrainSampler(fields);
      const design = designCircuit((x, z) => base.sampleHeight(x, z));
      self.postMessage({ fields, design }, { transfer: Object.values(fields).map(field => field.buffer) });
    }
  } catch (error) {
    console.warn('Background preparation failed', error);
    self.postMessage(null);
  }
};
