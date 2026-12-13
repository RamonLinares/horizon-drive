import type { QualitySettings } from './types';
import type { TerrainFields } from '../world/Terrain';
import { getCircuitVenue } from '../world/circuits';
import { textures } from './Textures';
import type { SurfaceBatch, SurfaceJob, TerrainJob } from './prepare.worker';

// One-shot workers release their scratch pools when the result is transferred.
// A blocked worker or storage failure leaves the normal synchronous builders
// available. Never let a stalled background task strand the loading screen.
function start<T>(job: SurfaceJob | TerrainJob) {
  let cancel = () => {};
  const result = new Promise<T | undefined>(resolve => {
    try {
      const worker = new Worker(new URL('./prepare.worker.ts', import.meta.url), { type: 'module' });
      const timeout = setTimeout(() => cancel(), 20000);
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
  let terrain: ReturnType<typeof start<TerrainFields>> | undefined;
  let family: string | undefined;
  // These are the shared full-resolution surfaces on high and ultra. Lower
  // tiers use smaller maps, built on demand to keep peak memory down.
  const surfaces: Promise<SurfaceBatch | undefined>[] = [];
  if ((quality.tier === 'high' || quality.tier === 'ultra') && navigator.hardwareConcurrency >= 6) {
    // The full 1024² asphalt tile accounts for about as many texels as
    // four ground maps. Keep it independent of the terrain material set.
    surfaces.push(start<SurfaceBatch>({ surfaces: [
      'grass', 'dirt', 'rock', 'gravel', 'sand', 'cliff',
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
    terrain = start<TerrainFields>({ id, detail: quality.terrainDetail, family });
  }
  return {
    select,
    async finish() {
      const [fields, batches] = await Promise.all([terrain?.result, Promise.all(surfaces)]);
      terrain = undefined;
      surfaces.length = 0;
      for (const batch of batches) {
        if (batch) for (const [name, pixels] of batch) textures.prime(name, pixels);
      }
      return fields;
    },
  };
}
