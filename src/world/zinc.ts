import { fbm, worley, worleyEdge, valueNoise, heightToNormal } from '../core/Textures';
import { smoothstep } from '../core/types';

/**
 * Hot-dip galvanised steel — the finish on every guardrail, post, column and
 * sign leg in the world, and previously the reason all of them read as "uniform
 * light grey with no galvanised mottling".
 *
 * Three things make zinc legible: the *spangle* (the crystal grains a hot-dip
 * coating freezes into, tens of millimetres across), fine longitudinal drag
 * marks from the rolling mill, and patchy white-rust oxide that goes dull and
 * dielectric where water sits. All three go in, and the oxide drives metalness
 * down as well as roughness up — dirt is not a metal, and letting it stay
 * metallic is what makes procedural steel look like grey plastic.
 */
export function generateZinc(n: number) {
  const np = n * n;
  const hgt = new Float32Array(np);
  const cellF = new Float32Array(np);
  const edgeF = new Float32Array(np);
  const scrF = new Float32Array(np);
  const oxF = new Float32Array(np);
  for (let y = 0; y < n; y++) {
    const v = (y + 0.5) / n;
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const i = y * n + x;
      const cell = worley(u, v, 7, 4211);          // spangle interiors
      const edge = worleyEdge(u, v, 7, 4211);      // crystal boundaries
      // Scratches run along U (the length of a swept beam) and are constant in
      // U, which is both physically right for rolled stock and the only way to
      // get an anisotropic feature out of a square-period lattice noise.
      const sc = (valueNoise(0.5, v * 96, 96, 313) - 0.5) * 0.66
        + (valueNoise(0.5, v * 32, 32, 907) - 0.5) * 0.34;
      const mask = 0.35 + 0.85 * valueNoise(u * 6, v * 6, 6, 411);
      const ox = fbm(u, v, { octaves: 4, frequency: 3, seed: 77 });
      cellF[i] = cell; edgeF[i] = edge; scrF[i] = sc * mask; oxF[i] = ox;
      hgt[i] = 0.52 * (1 - edge) + 0.26 * cell + 0.22 * (scrF[i] + 0.5);
    }
  }
  const nrm = heightToNormal(hgt, n, 1.5, { heightScale: 0.0016, tileMetres: 1.2 });
  const alb = new ImageData(n, n);
  const orm = new ImageData(n, n);
  const ad = alb.data, od = orm.data;
  for (let i = 0, p = 0; i < np; i++, p += 4) {
    const ox = smoothstep(0.38, 0.72, oxF[i]);                // white-rust patches
    const sp = (cellF[i] - 0.5) * 0.34 + scrF[i] * 0.5 - edgeF[i] * 0.10;
    // Weathered zinc → dull oxide, sRGB. Pass-09 measured the old base
    // (0.815–0.85) rendering the whole barrier as a blown cream smear brighter
    // than the concrete viaduct behind it: albedo that bright plus metalness 1
    // leaves nowhere for a sky reflection to go but white. Real service-age
    // galvanising is a MID-GREY — the brightness of a rail in sun must come
    // from the anisotropic specular streak, not from the diffuse floor.
    const r = (0.565 + sp * 0.15) * (1 - ox) + (0.415 + sp * 0.07) * ox;
    const g = (0.578 + sp * 0.15) * (1 - ox) + (0.420 + sp * 0.07) * ox;
    const b = (0.594 + sp * 0.15) * (1 - ox) + (0.408 + sp * 0.07) * ox;
    ad[p] = r * 255; ad[p + 1] = g * 255; ad[p + 2] = b * 255; ad[p + 3] = 255;
    od[p] = 255;                                              // AO (unused slot)
    od[p + 1] = (0.40 + edgeF[i] * 0.10 + ox * 0.42 + scrF[i] * 0.12) * 255;
    // Oxide is dielectric. This also keeps a diffuse floor over ~a third of the
    // surface, so the barrier can never go black if the IBL is weak.
    od[p + 2] = (1.0 - ox * 0.62) * 255;
    od[p + 3] = 255;
  }
  return { alb, nrm, orm };
}

export type ZincPixels = ReturnType<typeof generateZinc>;
