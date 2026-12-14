// Each workgroup handles a contiguous run of one species. A shared
// transformation stream feeds all LODs, with no CPU visibility readback.
struct Run {
  data: vec4u,   // start, end, output offset, first indirect command
  range: vec2f,
  flags: u32,    // mesh count (low byte), casts, reflects, L1 proxy, L0
  radius: f32,
  fade: vec4f,
}
struct IndexedDraw {
  indexCount: u32,
  instanceCount: atomic<u32>,
  firstIndex: u32,
  baseVertex: i32,
  firstInstance: u32,
}
@group(0) @binding(1) var<storage, read> transforms: array<mat4x4f>;
@group(0) @binding(2) var<storage, read> runs: array<Run>;
@group(0) @binding(3) var<storage, read_write> visible: array<u32>;
@group(0) @binding(4) var<storage, read_write> commands: array<IndexedDraw>;

fn append(run: Run, id: u32, list: u32) {
  let first = run.data.w + list * (arrayLength(&commands) / 4u);
  let slot = atomicAdd(&commands[first].instanceCount, 1u);
  visible[run.data.z + slot + list * (arrayLength(&visible) / 4u)] = id;
  for (var i = 1u; i < (run.flags & 255u); i++) {
    atomicAdd(&commands[first + i].instanceCount, 1u);
  }
}

// The sun looks down a parallel-sided volume. Its view includes casters
// behind the camera that shadow the road, especially at low sun angles.
fn inSun(q: vec4f, radius: f32, invRadius: f32) -> bool {
  return all(abs(q.xy) < vec2f(1. + radius * invRadius)) && abs(q.z-.5) < .5 + radius/899.;
}

fn inProbe(delta: vec3f, radius: f32) -> bool {
  // One face in steady state. A cut refreshes all six, with a single
  // conservative list that hardware clipping can reuse for each side.
  let mask = u32(frame.probe.w);
  let d = abs(delta);
  let major = max(max(d.x,d.y),d.z);
  if (major > frame.culling.w + radius) { return false; }
  // Cockpit reflections and the rolling cube share one compacted list.
  if ((mask & 64u) != 0u) {
    let z = -dot(frame.forward.xyz,delta);
    let y = dot(cross(frame.right.xyz,frame.forward.xyz),delta);
    if (z > -radius && abs(dot(frame.right.xyz,delta)) < .72*z+1.26*radius &&
        abs(y+z*.046) < .184*z+1.1*radius) { return true; }
  }
  let faces = mask & 63u;
  if (faces == 8u || faces == 0u) { return false; }
  if (faces == 63u) { return true; }
  let face = firstTrailingBit(faces);
  let along = delta[face >> 1u] * select(1.,-1.,(face & 1u) != 0u);
  return major < along + 1.415 * radius;
}

@compute @workgroup_size(64)
fn compact(@builtin(workgroup_id) wg: vec3u, @builtin(local_invocation_index) lane: u32) {
  let run = runs[wg.x];
  let id = run.data.x + lane;
  if (id >= run.data.y) { return; }
  let m = transforms[id];
  let p = m[3].xyz;
  let v = p - frame.eye.xyz;
  let d2 = dot(v, v);
  // One stable threshold per plant prevents a visible circular LOD boundary.
  let split = 0.94 + 0.12 * hash(p.xz);
  let inLOD = d2 >= sq(run.range.x * split) && d2 < sq(run.range.y * split);
  let proxy = (run.flags & 1024u) != 0u;
  let activeLOD = d2 >= sq(max(0.,run.fade.x)*split) && d2 < sq(run.fade.w*split);
  if (!activeLOD && !inLOD && !proxy && (run.flags & 512u) == 0u) { return; }
  let radius = run.radius * max(max(length(m[0].xyz), length(m[1].xyz)), length(m[2].xyz));
  if (activeLOD) {
    let depth = -dot(v, frame.camZ.xyz);
    let view = vec2f(dot(v, frame.camX.xyz), dot(v, frame.camY.xyz));
    let fov = vec2f(frame.camX.w, frame.camY.w);
    let limit = fov * max(0., depth) + radius * sqrt(1. + fov*fov);
    if (depth > -radius && all(abs(view) < limit)) {
      let d = sqrt(d2)/split;
      let fadeIn = smoothstep(run.fade.x,run.fade.y,d);
      let fadeOut = smoothstep(run.fade.z,run.fade.w,d);
      // A signed coverage in the high byte is shared by every vertex
      // and submesh. Incoming and outgoing levels are complementary.
      let fade = i32(round((fadeIn + fadeOut - 1.) * 127.));
      append(run, id | (bitcast<u32>(fade) << 24u), 0u);
    }
  }
  if (frame.options.x > 0. && (run.flags & 256u) != 0u) {
    if (inLOD && inSun(frame.shadow0 * vec4f(p,1.),radius,frame.culling.x)) {
      append(run,id,1u);
    }
    // Render one complete L1 proxy per tree into the far map.
    if (frame.culling.z > .5 && (run.flags & 2048u) == 0u && (inLOD || proxy) &&
        inSun(frame.shadow1 * vec4f(p,1.),radius,frame.culling.y)) {
      append(run,id,2u);
    }
  }
  if ((run.flags & 512u) != 0u && inProbe(p-frame.probe.xyz,radius)) { append(run,id,3u); }
}
