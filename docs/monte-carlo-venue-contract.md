# Monte Carlo venue — cross-subsystem contract (frozen by the integrator)

The fifth circuit `monte-carlo` (src/world/circuits.ts: `CIRCUIT_MONTE_CARLO`,
`VENUE_STREET`, conditions with `sunAzimuthOffset/hazeBoost/seaMix/floodAlwaysOn`)
is a harbour STREET circuit. Five subsystem owners build its dressing in
parallel. This file freezes every seam between them. Ducks, not imports —
follow the existing publish/consume patterns (Props barriers → physics;
Traffic CarBody[] → physics).

## Who owns what

- **RoadNetwork**: src/world/RoadNetwork.ts, src/world/roadMaterial.ts
- **Terrain**: src/world/Terrain.ts, src/world/terrainMaterial.ts
- **Props**: src/world/Props.ts
- **Scatter**: src/world/Scatter.ts
- **Environment**: src/render/Environment.ts, src/render/Sky.ts, src/render/PostFX.ts
- Integrator: circuits.ts (done), main.ts, tools/. Nobody else touches these,
  and nobody touches src/core/types.ts or another owner's files. Shared
  texture needs go through the existing `textures` singleton generators only
  (coordinate via existing generic maps — do NOT edit src/core/Textures.ts;
  if a bespoke map is unavoidable, build it locally with a CanvasTexture in
  your own file following Props' local-canvas precedents).

## The seams

1. **Tunnel corridor flag** (RoadNetwork → Terrain). RoadNetwork marks every
   corridor point whose station lies inside the element NAMED `'Tunnel'`
   (match `name === 'Tunnel'` exactly on the monte-carlo layout only) with
   `covered: true`. Terrain presence-checks it exactly the way it checks
   `envelope` today (Terrain.ts:1798-1809) and SKIPS the grade-to-road and
   corridor-mask write for covered stations, so natural ground stays over the
   bore. Both sides must be inert when the field is absent (probe97
   bit-identity on ashcombe-gp / ashcombe-club).

2. **Covered ranges** (RoadNetwork → Props, Environment). RoadNetwork
   publishes `coveredRanges(): Array<{ s0: number; s1: number }>` (built
   arc-length metres, empty array on every other circuit). Props duck-types
   it (`typeof road.coveredRanges === 'function'`) to place the tunnel bore,
   portals and luminaires. Environment may use it for exposure hinting but
   must degrade safely without it.

3. **Sea** (Terrain → Props, Environment). Terrain owns the harbour landform,
   the water surface mesh and its material. It publishes on the terrain
   instance:
   - `seaLevelY: number | undefined` — undefined on non-street venues.
   - `isHarbourWater(x: number, z: number): boolean` — true where the water
     surface exists at (x,z) (basin + open sea).
   Props uses these to place the quay edge, moored yachts (hulls sit AT
   seaLevelY) and harbour furniture. All consumers presence-check.

4. **Tunnel lamps** (Props → Environment). Props publishes tunnel luminaires
   through the SAME seam floodlight masts use today (the flood emitter list
   Environment bakes from). On `monte-carlo` (floodlit: false,
   floodAlwaysOn: true) Props builds NO stadium masts — only the tunnel
   luminaire chain along `coveredRanges()`. Environment compiles the flood
   term when `floodlit || floodAlwaysOn` and, when `floodAlwaysOn`, does not
   gate its contribution on night. Warm tint (sodium ~3000K) for the tunnel.

5. **Venue detection**. Everyone gates street behaviour on
   `getCircuitVenue().street === true` (a new OPTIONAL field), read
   defensively (`(venue as {street?: boolean}).street` if typed narrowly —
   but the real `VenueProfile` type now declares it, so import the type).
   NOTHING keyed on `style === 'circuit'` changes meaning: street venues KEEP
   circuit tarmac, kerbs-on-corners, continuous barriers, suppression of
   hedgerow/telegraph/villages.

6. **Barrier offset**. `VenueProfile.barrierOffset` (1.6 m on monte-carlo) is
   the stand-off from tarmac edge to barrier face. Props uses it instead of
   the 4 m `V_BARRIER_MIN` floor when `venue.street`; RoadNetwork's graded
   bench floor may narrow for street only.

7. **World orientation facts** (measured): the plan starts at heading +Z; T1
   turns the lap toward −X (the hill side). The tunnel and the open sea lie
   on the −X side of the recentred plan; the harbour basin sits INSIDE the
   loop. Do not hard-code coordinates: derive harbour geometry from the road
   spline at boot (quai stations = elements between 'Quai des Etats-Unis' and
   'T15 Rascasse'; tunnel stations from coveredRanges; basin ≈ region
   enclosed between pit straight and the quai run). Terrain decides the final
   sea level; nominal target: quay deck ~4 m above water.

## Hard rules (from AGENT_BRIEF.md — read it first, it is short)

- `npx tsc --noEmit` clean before you finish. No new npm deps, no binary
  assets, no network. Allocation-free hot paths. Dispose properly.
- 60 fps @1920×1080 M-series: whole-frame ~1600 draws / ~4M tris. Instance
  everything repeated; respect ctx.quality tiers.
- The four incumbent circuits MUST NOT MOVE: tools/probe97.mjs hashes the
  heightfield, corridor mask and every road vertex on the two Ashcombe
  layouts bit-for-bit. Every street/harbour branch must be provably inert
  off monte-carlo (presence-gated, venue-gated at construction time).
- Do NOT run tools/capture.mjs or the probes — the integrator runs them on
  the shared dev server. Verify with tsc and, if you need live checks, ask
  the integrator in your final report.
- New materials must call `ctx.env.registerMaterial(mat)` at construction.
- Register new update()/dispose() work in your existing subsystem lifecycle.

## Art direction (the bar is Forza Horizon)

Golden hour (17.6 h, sun swung over the sea by sunAzimuthOffset −135°),
azure-to-amber gradient sky with marine haze, glittering sun path on water.
Belle-époque Monte Carlo: cream/ochre/terracotta facades with white reliefs,
balustraded balconies, arched windows, mansard roofs, striped awnings;
a casino landmark on the Casino plateau; superyachts and sailboats moored in
the basin; palm avenue along the quay; red-white armco tight to the tarmac
with sponsor-free hoardings; the tunnel bore with warm luminaire wash.
Surfaces must tell wear stories at every distance (AGENT_BRIEF "what AAA
means"). A single perfectly lit, well-composed frame beats a pile of bloom.
