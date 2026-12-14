import type { QualitySettings } from './types';
import type { GroundJob, GroundLighting } from '../world/Terrain';
import { getCircuitVenue } from '../world/circuits';
import { textures } from './Textures';
import type { DetailBatch, DetailJob, SurfaceBatch, SurfaceJob, TerrainBatch, TerrainJob } from './prepare.worker';

// One-shot workers release their scratch pools when the result is transferred.
// A blocked worker or storage failure leaves the normal synchronous builders
// available. Never let a stalled background task strand the loading screen.
function start<T>(job: SurfaceJob | TerrainJob | DetailJob | GroundJob, timeoutMs = 20000) {
  let cancel = () => {};
  const result = new Promise<T | undefined>(resolve => {
    try {
      const worker = new Worker(new URL('./prepare.worker.ts', import.meta.url), { type: 'module' });
      const timeout = setTimeout(() => cancel(), timeoutMs);
      const finish = (value?: T) => {
        clearTimeout(timeout);
        worker.terminate();
        resolve(value);
      };
      cancel = () => finish();
      worker.onmessage = e => finish(e.data ?? undefined);
      worker.onerror = worker.onmessageerror = cancel;
      worker.postMessage(job);
    } catch {
      cancel();
      resolve(undefined);
    }
  });
  return { result, cancel };
}

export function prepareWorld(quality: QualitySettings) {
  let terrain: ReturnType<typeof start<TerrainBatch>> | undefined;
  let family: string | undefined;
  // These are the shared full-resolution surfaces on high and ultra. Lower
  // tiers use smaller maps, built on demand to keep peak memory down.
  let details: Promise<DetailBatch | undefined> | undefined;
  const surfaces: Promise<SurfaceBatch | undefined>[] = [];
  if ((quality.tier === 'high' || quality.tier === 'ultra') && navigator.hardwareConcurrency >= 6) {
    details = start<DetailBatch>({
      atlases: typeof OffscreenCanvas === 'undefined' ? [] : ['foliage', 'billboardTree'],
      masks: [['smokePuff', 256], ['dustPuff', 256], ['sparkStreak', 256], ['skidMark', 256],
        ['raindrop', 256], ['radialFade', 256], ['lensDirt', 512]],
      zinc: quality.tier === 'ultra' ? 512 : 256,
    }).result;
    // The full 1024² asphalt tile accounts for about as many texels as
    // four ground maps. Keep it independent of the terrain material set.
    surfaces.push(start<SurfaceBatch>({ surfaces: [
      'grass', 'dirt', 'rock', 'gravel', 'sand', 'cliff', 'brick', 'woodPlank', 'rustMetal',
    ] }).result);
    surfaces.push(start<SurfaceBatch>({ surfaces: [
      'asphalt', 'concrete', 'bark', 'kerb', 'roadLine', 'metalPainted', 'tyre', 'carbonFibre',
    ] }).result);
  }

  function select(id: string) {
    // All non-street layouts grade the same base. Only harbour generation
    // uses the selected circuit plan before the road is constructed.
    const next = getCircuitVenue(id).street ? id : 'valley';
    if (family === next) return;
    family = next;
    terrain?.cancel();
    terrain = start<TerrainBatch>({ id, detail: quality.terrainDetail, family });
  }
  return {
    select,
    async shade(job: GroundJob) {
      // Keep the live heightfield and the surface mask available to the
      // placement pass. The worker receives a snapshot and returns its pixels.
      if (navigator.hardwareConcurrency < 6) return undefined;
      return start<GroundLighting>(job, 1500).result;
    },
    async finish() {
      const [landscape, batches, detail] = await Promise.all([terrain?.result, Promise.all(surfaces), details]);
      details = undefined;
      if (detail) {
        for (const sprite of detail.sprites) textures.primeAtlas(sprite);
        for (const mask of detail.masks) textures.primeMask(mask);
      }
      terrain = undefined;
      surfaces.length = 0;
      for (const batch of batches) {
        if (batch) for (const [name, pixels] of batch) textures.prime(name, pixels);
      }
      return { fields: landscape?.fields, design: landscape?.design, zinc: detail?.zinc };
    },
  };
}
