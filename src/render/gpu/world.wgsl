struct Instance {
  model: mat4x4f,
  previous: mat4x4f,
  tint: vec4f,
}
struct Material {
  base: vec4f,
  surface: vec4f,
  emission: vec4f,
  info: vec4f,
  uv: vec4f,
  mask: vec4f,
  fade: vec4f,
  sway: vec4f,
  dry: vec4f,
  stock: vec4f,
  retro: vec4f,
}
struct Vertex {
  @location(0) pos: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) data: vec4f,
}
struct Surface {
  @builtin(position) clip: vec4f,
  @location(0) p: vec3f,
  @location(1) n: vec3f,
  @location(2) uv: vec2f,
  @location(3) data: vec4f,
  @location(4) last: vec4f,
  @location(5) @interpolate(flat) fade: f32,
  @location(6) rest: vec3f,
}
struct Fragment {
  @location(0) color: vec4f,
  @location(1) velocity: vec4f,
  @location(2) geometry: vec4f,
}
@group(0) @binding(1) var<storage, read> instances: array<Instance>;
@group(0) @binding(2) var<storage, read> plants: array<mat4x4f>;
@group(1) @binding(0) var<uniform> mat: Material;
@group(1) @binding(1) var albedoTex: texture_2d<f32>;
@group(1) @binding(2) var normalTex: texture_2d<f32>;
@group(1) @binding(3) var ormTex: texture_2d<f32>;
@group(1) @binding(4) var filtered: sampler;
@group(2) @binding(0) var heights: texture_2d<f32>;
@group(2) @binding(1) var farHeights: texture_2d<f32>;
@group(2) @binding(2) var slopes: texture_2d<f32>;
@group(2) @binding(3) var farSlopes: texture_2d<f32>;
@group(2) @binding(4) var biome: texture_2d<f32>;
@group(2) @binding(5) var venue: texture_2d<f32>;
@group(2) @binding(6) var meadow: texture_2d<f32>;
@group(2) @binding(7) var stone: texture_2d<f32>;
@group(2) @binding(8) var noiseTex: texture_2d<f32>;
@group(2) @binding(9) var repeatSampler: sampler;
@group(2) @binding(10) var edgeSampler: sampler;
@group(2) @binding(11) var woodland: texture_2d<f32>;
@group(2) @binding(12) var strata: texture_2d<f32>;
@group(2) @binding(13) var relief: texture_2d<f32>;

const VERTEX_COLOR = 1u;
const UNLIT = 2u;
const MAPPED = 4u;
const NORMAL = 8u;
const ORM = 16u;
const PAINT = 32u;
const GLASS = 64u;
const TAIL = 128u;
const EMISSIVE_MAP = 256u;
const WIND = 512u;
const BILLBOARD = 1024u;
const LEAVES = 2048u;
const FLAG = 4096u;
const ROTOR = 8192u;
const PEOPLE = 16384u;
const CAR = 32768u;
const CUTOUT = 65536u;
const OUTCROP = 131072u;
const MIRROR = 262144u;
const SIDE_MIRROR = 524288u;
const HEDGE = 1048576u;
const SHRINK = 2097152u;
const DISSOLVE = 4194304u;
const WIRE = 8388608u;
fn has(bit: u32) -> bool { return (u32(mat.info.x) & bit) != 0u; }
fn noise(p: vec2f) -> f32 { return textureSampleLevel(noiseTex, repeatSampler, p / 256., 0.).x; }

fn worldNormal(m: mat4x4f, n: vec3f) -> vec3f {
  // Inverse transpose for orthogonal, possibly mirrored, non-uniform axes.
  let a = m[0].xyz; let b = m[1].xyz; let c = m[2].xyz;
  let scale2 = max(vec3f(1e-10), vec3f(dot(a,a), dot(b,b), dot(c,c)));
  return normalize(mat3x3f(a,b,c) * (n / scale2));
}
fn plantingTint(root: vec2f, seed: vec2f) -> vec3f {
  let bank = .5+.5*sin(root.x*.0113+1.7)*sin(root.y*.0087-.6);
  let group = .5+.5*sin(root.x*.287+root.y*.161+2.4)*sin(root.y*.221-root.x*.133-.9);
  let drought = sat(bank*.58 + group*.34 + (seed.x-.5)*.44 + mat.sway.w);
  var hue = vec3f(1.);
  if (mat.stock.x == 1.) {
    let index = min(3u,u32(4.*sq(seed.y)));
    hue = array<vec3f,4>(vec3f(.84,1.06,.90),vec3f(1.12,1.04,.74),
        vec3f(.98,.93,.72),vec3f(1.26,.90,.62))[index];
  } else if (mat.stock.x == 2.) {
    hue = mix(vec3f(.86,1.,1.12),vec3f(1.08,1.01,.84),seed.y);
  }
  hue *= 1.+vec3f(1.,-1.,-1.)*mat.dry.rgb*drought;
  hue = mix(vec3f(1.),hue,.72);
  return hue * ((.78+.31*seed.x+(group-.5)*.17) / max(.001,luma(hue)));
}
fn plantShape(pos: vec3f, seed: vec2f) -> vec3f {
  // A tree's limbs, cards and low resolution silhouette use the same
  // transform. Roots stay fixed across shader, shadow and reflection views.
  let theta = seed.x * 6.283185;
  let axis = vec2f(cos(theta),sin(theta));
  let perp = vec2f(-axis.y,axis.x);
  let stretch = mat.sway.y * (2.*seed.y-1.);
  let q = vec2f(dot(pos.xz,axis),dot(pos.xz,perp))*vec2f(1.+stretch,1.-stretch*.85);
  let lean = sq(max(0.,pos.y))*.019*mat.sway.y*(2.*seed.x-1.);
  let warped = axis*q.x+perp*q.y+lean*vec2f(cos(theta*1.7+1.3),sin(theta*1.7+1.3));
  return vec3f(warped.x,pos.y*(1.+stretch*.275),warped.y);
}
// Evaluate current and previous positions together. The same field drives
// grass, bark and foliage using the species' stiffness and authored fade.
fn bend(p: vec3f, origin: vec3f, lateral: f32) -> vec3f {
  let lengthY = max(.01,p.y-origin.y);
  let dx = clamp(lateral,-.87*lengthY,.87*lengthY);
  let dz = frame.wind.xy*dx;
  return p+vec3f(dz.x,sqrt(max(0.,lengthY*lengthY-dx*dx))-lengthY,dz.y);
}
fn rotateBlade(pos: vec3f, phase: f32) -> vec3f {
  let c = cos(phase);
  let s = sin(phase);
  return vec3f(mat2x2f(c,s,-s,c)*pos.xy,pos.z);
}
fn geometry(v: Vertex, m: mat4x4f, last: mat4x4f, tint: vec4f) -> Surface {
  let pos = v.pos;
  var p = (m * vec4f(pos, 1.)).xyz;
  var prev = p;
  var rest = p;
  let time = vec2f(frame.eye.w,frame.effects.x);
  if (has(WIND)) {
    let root = m[3].xyz;
    let seed = vec2f(hash(root.xz),hash(root.zx*1.7+vec2f(11.3,-4.7)));
    if (mat.sway.y > 0.) { p = (m*vec4f(plantShape(pos,seed),1.)).xyz; }
    let distance = length(frame.eye.xyz-root);
    rest = p;
    prev = p;
    var scale = vec2f(1.);
    if (mat.sway.z > 0.) {
      let dist = vec2f(distance,length(frame.lastEye.xyz-root));
      scale = smoothstep(vec2f(mat.fade.x),vec2f(mat.fade.y),dist)*
        (1.-smoothstep(vec2f(mat.fade.z),vec2f(mat.fade.w),dist));
      p = root + (rest-root)*vec3f(.62+.38*scale.x,scale.x,.62+.38*scale.x);
      prev = root + (rest-root)*vec3f(.62+.38*scale.y,scale.y,.62+.38*scale.y);
    }
    if (distance < 290. && v.data.w > 0.) {
      let along = dot(root.xz,vec2f(.5646,.8253));
      let swell = sin(along*.103-time*.8+2.1);
      let gust = .5*(swell + sin(along*.285-time*1.85+seed.x*4.2));
      let flutter = sin(time*8.7+seed.y*63.+dot(rest.xz,vec2f(.55,.71)));
      let wind = (.17+.07*min(22.,frame.weather.w))*(1.+.8*frame.weather.y);
      let pressure = wind*mat.sway.x*v.data.w*(1.-smoothstep(80.,290.,distance));
      let offset = (gust+.137*flutter)*(.48+.22*swell)*pressure*scale;
      p = bend(p,root,offset.x);
      prev = bend(prev,root,offset.y);
    }
  } else if (has(SHRINK)) {
    // All vertices of an instanced prop follow one rigid scale. Camera
    // and shadow views have separate bands but use the same eye.
    let origin = m[3].xyz;
    let dist = vec2f(length(origin-frame.eye.xyz),length(origin-frame.lastEye.xyz));
    let s = 1.-smoothstep(vec2f(mat.fade.x),vec2f(mat.fade.y),dist);
    p = origin + (rest-origin)*s.x;
    prev = origin + (rest-origin)*s.y;
  } else if (has(FLAG)) {
    let wave = sin(time * 3.4 + p.x * 2.45 + p.z) * (.13 + .22 * v.uv.x) * v.uv.x;
    p.z += wave.x;
    prev.z += wave.y;
  } else if (has(ROTOR)) {
    p = (m * vec4f(rotateBlade(pos,time.x*tint.w),1.)).xyz;
    prev = (m * vec4f(rotateBlade(pos,time.y*tint.w),1.)).xyz;
  } else if (has(PEOPLE)) {
    let bob = .035*sin(tint.w*14. + time*5.);
    p.y += bob.x;
    prev.y += bob.y;
  } else if (has(CAR)) {
    prev = (last * vec4f(pos, 1.)).xyz;
  }
  let n = worldNormal(m, v.normal);
  var color = tint.rgb * select(vec3f(1.), v.data.rgb, has(VERTEX_COLOR));
  var alpha = v.data.w;
  if (has(WIND)) {
    let root = m[3].xz;
    color *= plantingTint(root,vec2f(hash(root),hash(root.yx*1.7+vec2f(11.3,-4.7))));
    alpha = 1.;
  }
  let uv = v.uv * mat.uv.xy + mat.uv.zw;
  var clip = project(p);
  // Respect authored decal offsets in reversed Z without moving their shadows.
  clip.z -= mat.mask.w * 1.5e-6 * max(.02, clip.z);
  return Surface(clip, p, n, uv, vec4f(color, alpha), frame.lastVP * vec4f(prev, 1.), 0., rest);
}
@vertex fn modelVS(v: Vertex, @builtin(instance_index) index: u32) -> Surface {
  let a = instances[index];
  return geometry(v, a.model, a.previous, a.tint);
}
@vertex fn plantVS(v: Vertex, @location(4) index: u32) -> Surface {
  let m = plants[index & 0x00ffffffu];
  var out = geometry(v,m,m,vec4f(1.));
  out.fade = f32(bitcast<i32>(index) >> 24u) / 127.;
  return out;
}
@vertex fn roadVS(v: Vertex, @builtin(instance_index) index: u32) -> Surface {
  let m = instances[index].model;
  let p = (m * vec4f(v.pos, 1.)).xyz;
  return Surface(project(p), p, worldNormal(m, v.normal), v.uv, v.data, frame.lastVP * vec4f(p, 1.), 0., p);
}

fn propFade(p: vec3f) -> f32 {
  return smoothstep(mat.fade.x,mat.fade.y,length(frame.eye.xyz-p));
}
fn dither(pixel: vec2f) -> f32 {
  return fract(52.9829189 * fract(dot(pixel,vec2f(.06711056,.00583715))));
}
@fragment fn alphaShadow(in: Surface) {
  if (textureSample(albedoTex, filtered, in.uv).a < mat.emission.w) { discard; }
  if (has(DISSOLVE) && dither(in.clip.xy) < propFade(in.p)) { discard; }
}

// The temporal resolver uses true previous clip coordinates on the body,
// wheels and every rival, even when the camera and vehicle are both moving.
fn output(in: Surface, color: vec3f, alpha: f32, reactive: f32) -> Fragment {
  let uv = in.clip.xy / frame.size.xy - frame.jitter.xy;
  let motion = texUV(in.last) - uv;
  let fading = in.fade != 0. || (has(DISSOLVE) && length(frame.eye.xyz-in.p) > mat.fade.x);
  let coverage = select(reactive,-1.,fading);
  return Fragment(vec4f(clamp(color, vec3f(0.), vec3f(96.)), alpha),
    vec4f(clamp(motion, vec2f(-2.), vec2f(2.)), max(0., in.last.w), coverage),
    vec4f(normalize(in.n)*.5+.5,0.));
}
