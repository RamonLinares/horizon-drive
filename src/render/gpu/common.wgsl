// Matrices use WebGPU's [0,1] clip range. The main view uses reversed Z,
// shadow views use ordinary depth. Camera jitter is applied AFTER projection
// and is deliberately absent from the motion vectors.
struct Frame {
  vp: mat4x4f,
  lastVP: mat4x4f,
  inverseVP: mat4x4f,
  shadow0: mat4x4f,
  shadow1: mat4x4f,
  eye: vec4f,        // camera and clock
  sun: vec4f,        // direction and direct irradiance
  light: vec4f,      // sun tint and daylight
  sky: vec4f,        // sky radiance and eye exposure
  ground: vec4f,     // ground bounce and haze
  weather: vec4f,    // cloud cover, rain, surface wetness, wind speed
  size: vec4f,       // shading width, height, output width, height
  jitter: vec4f,     // offset in UV, history valid, delta time
  route: vec4f,      // lap length, circuit, street, sea level
  wind: vec4f,       // wind XZ, speed, shutter
  lampRect: vec4f,
  lampHeight: vec4f,
  lampTint: vec4f,
  lampTune: vec4f,
  car: vec4f,        // world position, brake
  forward: vec4f,    // car +Z, lights
  right: vec4f,      // car -X, camera mode
  grid: vec4f,       // terrain extent, far span, blend start/end
  skirt: vec4f,      // tile subdivisions, min depth, slope, cell spacing
  options: vec4f,    // shadow strength, frame index, tunnel lid origin, near clip
  camX: vec4f,
  camY: vec4f,
  camZ: vec4f,
  lastEye: vec4f,
  // World footprint and heading for the player and nearby opponents.
  // The head count is in lastEye.w, the spare component of the previous eye.
  cars: array<vec4f,16>,
  tail: vec4f,       // source centre and intensity
  cabin: vec4f,
  probe: vec4f,      // reflection origin, active face mask
  culling: vec4f,    // inverse cascade radii, far refresh, local probe range
  clouds: vec4f,     // wind offset in metres
  effects: vec4f,    // previous animation time, SSAO, depth of field, bloom
}
@group(0) @binding(0) var<uniform> frame: Frame;

fn sat(x: f32) -> f32 { return clamp(x, 0., 1.); }
fn sq(x: f32) -> f32 { return x * x; }
fn pow5(x: f32) -> f32 { return x*x*x*x*x; }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
fn hash(p: vec2f) -> f32 {
  var q = fract(vec3f(p.xyx) * vec3f(0.1031, 0.1030, 0.0973));
  q = q + dot(q, q.yzx + vec3f(33.33));
  return fract((q.x + q.y) * q.z);
}
fn texUV(clip: vec4f) -> vec2f {
  return clip.xy / max(clip.w, 1e-5) * vec2f(0.5, -0.5) + 0.5;
}
fn project(p: vec3f) -> vec4f {
  let clip = frame.vp * vec4f(p, 1.);
  return vec4f(clip.xy + frame.jitter.xy * vec2f(2, -2) * clip.w, clip.zw);
}
fn viewRay(uv: vec2f) -> vec3f {
  let ndc = uv * vec2f(2, -2) + vec2f(-1, 1);
  return normalize(frame.camX.xyz * ndc.x * frame.camX.w + frame.camY.xyz * ndc.y * frame.camY.w - frame.camZ.xyz);
}
