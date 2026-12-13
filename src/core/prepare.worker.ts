import { generateTerrainFields, type TerrainFields } from '../world/Terrain';
import { setSessionCircuitId } from '../world/circuits';
import { generateSurface, type SurfaceName, type SurfacePixels } from './Textures';

export type TerrainJob = { id: string; detail: number; family: string };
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

self.onmessage = async ({ data }: MessageEvent<TerrainJob | SurfaceJob>) => {
  try {
    if ('surfaces' in data) {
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
      self.postMessage(fields, { transfer: Object.values(fields).map(field => field.buffer) });
    }
  } catch (error) {
    console.warn('Background preparation failed', error);
    self.postMessage(null);
  }
};
