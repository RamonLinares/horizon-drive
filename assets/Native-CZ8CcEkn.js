import{C as e,S as t,_ as n,a as r,b as i,f as a,g as o,h as s,i as c,l,m as u,n as d,o as f,p,r as m,s as h,t as g,u as _,v,y}from"./index-CpsQn7lZ.js";var b=class{device;format;name;quality;domElement=document.createElement(`canvas`);context;capabilities={getMaxAnisotropy:()=>16};info={render:{calls:0,triangles:0,lines:0},memory:{geometries:0,textures:0},programs:[]};toneMappingExposure=1;disposed=!1;ratio=1;width=0;height=0;constructor(e,t,n,r){this.device=e,this.format=t,this.name=n,this.quality=r;let i=this.domElement.getContext(`webgpu`);if(!i||!(`configure`in i))throw Error(`WebGPU canvas unavailable`);this.context=i,this.domElement.style.display=`block`,this.fit(),i.configure({device:e,format:t,alphaMode:`opaque`})}fit(){c(this,this.quality,1,this.quality.tier===`ultra`?32e5:21e5)}dispose(){this.disposed||(this.disposed=!0,this.context.unconfigure(),this.device.destroy())}getPixelRatio(){return this.ratio}setPixelRatio(e){this.ratio=e,this.width&&this.setSize(this.width,this.height)}getSize(e){return e.set(this.width,this.height)}setSize(e,t,n=!1){this.width=e,this.height=t;let r=this.device.limits.maxTextureDimension2D,i=Math.max(1,Math.min(r,Math.floor(e*this.ratio))),a=Math.max(1,Math.min(r,Math.floor(t*this.ratio)));this.domElement.width!==i&&(this.domElement.width=i),this.domElement.height!==a&&(this.domElement.height=a)}getDrawingBufferSize(e){return e.set(this.domElement.width,this.domElement.height)}};async function x(e){let t=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(!t||t.info?.isFallbackAdapter)return null;let n=t.info,r=n?.description||[n?.vendor,n?.architecture].filter(Boolean).join(` `)||`WebGPU`,i=[];t.features.has(`timestamp-query`)&&i.push(`timestamp-query`);let a=await t.requestDevice({label:`Horizon Drive`,requiredFeatures:i});try{return new b(a,navigator.gpu.getPreferredCanvasFormat(),r,e)}catch(e){throw a.destroy(),e}}var S=`// Matrices use WebGPU's [0,1] clip range. The main view uses reversed Z,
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
`,C=`struct Instance {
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
`,ee=`@group(3) @binding(0) var shadowMaps: texture_depth_2d_array;
@group(3) @binding(1) var shadowFilter: sampler_comparison;
@group(3) @binding(2) var lamps: texture_2d<f32>;
@group(3) @binding(3) var localMap: texture_2d_array<f32>;

fn zenith() -> vec3f {
  let day = frame.light.w;
  let blue = vec3f(.021, .133, .45);
  let overcast = vec3f(.36, .44, .54);
  let daytime = mix(blue, overcast, sq(frame.weather.x)) * (.33 + .67 * smoothstep(.015,.38,frame.sun.y));
  return mix(vec3f(.00056,.001,.0035), daytime, day) + frame.sky.rgb * .19;
}
fn horizon(mu: f32) -> vec3f {
  let day = frame.light.w;
  let cloud = frame.weather.x;
  let light = frame.light.rgb * frame.sun.w;
  let sunset = (1.-smoothstep(.06,.57,frame.sun.y))*(1.-sq(cloud));
  let haze = mix(vec3f(.39,.595,.876),vec3f(.442,.5,.602),cloud)*day;
  let warm = mix(vec3f(.003,.004,.009),vec3f(1.7,.67,.242),day);
  let base = mix(haze+vec3f(.002,.003,.008),warm,sunset*(.38+.6*sat(mu)));
  return base + light*(.024+.11*sq(sat(mu))) + frame.sky.rgb*.095;
}
fn atmosphere(ray: vec3f, mu: f32) -> vec3f {
  let grad = exp(-max(ray.y, 0.) * 10.1);
  let scatter = .013 / max(.017, 1.019 - mu);
  return mix(zenith(), horizon(mu), grad) + frame.light.rgb * frame.sun.w * scatter;
}
// One moving cloud field in world space. Projecting it toward the sun
// also gives the shadow on the valley floor and the broad streaks in paint.
fn cloudUV(p: vec3f, ray: vec3f) -> vec2f {
  let inv = inverseSqrt(ray.y*ray.y + .0049);
  return (p.xz - frame.clouds.xy + ray.xz*(max(120.,915.-p.y)*inv))*.00156;
}
fn bank(uv: vec2f) -> f32 {
  let wide = textureSampleLevel(noiseTex,repeatSampler,uv/256.,0.);
  let broken = noise((uv+wide.gb*.43)*2.16);
  return .69*wide.r+.31*broken;
}
fn cloudCover(uv: vec2f) -> f32 {
  let cutoff = .733-.492*frame.weather.x;
  return smoothstep(cutoff-.086,cutoff+.153,bank(uv));
}
fn cloudShadow(p: vec3f) -> f32 {
  let sun = frame.sun.xyz;
  let strength = smoothstep(.015,.23,sun.y) * smoothstep(.02,.33,frame.weather.x);
  let uv = cloudUV(p,sun);
  return 1. - strength*.32*cloudCover(uv+sun.xz*(.195/max(.14,sun.y)));
}
fn skyColor(ray: vec3f, pixel: vec2f) -> vec3f {
  let mu = dot(ray, frame.sun.xyz);
  var sky = atmosphere(ray, mu);
  let day = frame.light.w;
  let cover = frame.weather.x;
  let sun = frame.light.rgb * frame.sun.w;
  let base = cloudUV(frame.eye.xyz,ray);
  let rim = pow(sat(mu),8.);
  let fade = smoothstep(-.009,.122,ray.y);
  var mass = 0.;
  if (fade > 0. && cover > .015) {
    // Look through a shallow layer. The base is flat, the denser centres
    // tower above it, and an offset sun tap shades the underside of each bank.
    let slope = ray.xz*(.236*inverseSqrt(ray.y*ray.y+.023));
    let threshold = .79-.478*cover;
    let offset = fract(52.982 * fract(dot(pixel,vec2f(.06711056,.00583715)))+.618034*frame.options.y);
    let gray = mix(vec3f(.28,.358,.47),vec3f(.138,.18,.249),cover);
    let ambientCloud = gray*day + frame.sky.rgb*.32 + vec3f(.0009,.0013,.0036);
    let edge = frame.sun.xz * (.206/max(.41,frame.sun.y));
    let layers = select(8,5,frame.size.x < .81*frame.size.z);
    let weight = 1./f32(layers);
    let opacity = weight * (4.8+.65/(.26+abs(ray.y)));
    let a = mat2x2f(.8,.6,-.6,.8);
    var cloud = vec3f(0.);
    for (var i = 0; i < layers; i++) {
      let h = (f32(i)+offset)*weight;
      let p = base + slope*h;
      let w = textureSampleLevel(noiseTex,repeatSampler,(a*p*4.43+h*.54)/256.,0.);
      let field = bank(p+(w.gb-.5)*.256);
      let rough = (.69*w.r+.31*noise(p*12.7+h*1.42))-.5;
      let vapor = field + rough*.36 - .18*sq(h) - .035*(1.-smoothstep(0.,.16,h));
      let density = smoothstep(threshold-.059,threshold+.154,vapor);
      if (density > 0.) {
        let light = sat(.62+h*.37+(field-bank(p+edge))*2.43);
        let transmit = sq(1.-density)*(.23+.82*rim);
        let sunlit = sun*((.017+.233*light*light)*(.59+.41*h)+.31*transmit);
        let absorb = (1.-mass)*(1.-exp2(-opacity*density));
        cloud += absorb*(ambientCloud*(.6+.38*light+.21*h) + sunlit);
        mass += absorb;
        if (mass > .991) { break; }
      }
    }
    let veil = smoothstep(.28,.95,cover)*.21;
    let amount = fade * smoothstep(.015,.135,cover) * (.63+.37*smoothstep(.03,.25,ray.y));
    sky += (cloud-sky*mass)*amount*(1.-veil);
    mass *= amount;
  }
  let disc = smoothstep(.999968, .999992, mu);
  sky += sun * disc * (1.-mass*.994) * 11.;
  sky += sun * .025 * exp2((mu-1.) * 86.);
  if (day < .98) {
    let q = ray.xy / (.95 + abs(ray.z)) * 940.;
    let st = hash(floor(q));
    let star = smoothstep(.9992,1.,st) * (1.-smoothstep(.06,.48,length(fract(q)-.5)));
    sky += (1.-day) * (1.-mass) * star * .47;
  }
  return sky;
}

fn fogged(color: vec3f, p: vec3f) -> vec3f {
  let delta = p - frame.eye.xyz;
  let dist = length(delta);
  let mu = dot(delta,frame.sun.xyz) / max(.1,dist);
  let density = .00010 + frame.ground.w*.00042 + frame.weather.y*.00069;
  let lower = clamp((frame.eye.y - p.y)*.0015, -.43, .32);
  let age = max(0., dist-14.) * density * (1.+lower);
  let sunHaze = frame.light.w * (1.-smoothstep(.13,.41,frame.sun.y)) * (1.-sq(frame.weather.x));
  let air = mix(vec3f(.004,.006,.014), vec3f(.249,.371,.623), frame.light.w)
      + frame.light.rgb * sunHaze * (.105+.64*sq(sat(mu)));
  let scatter = mix(air, horizon(mu), .051 + .56*smoothstep(280.,3650.,dist));
  return mix(color, scatter, 1.-exp(-age * (1. + min(age,.95)*.32)));
}

fn shadowPCF(p: vec3f, n: vec3f, far: bool) -> f32 {
  let amount = select(.024, .106, far);
  let p0 = p + n * amount * (1.15 - .81 * sat(dot(n, frame.sun.xyz)));
  let matrixP = vec4f(p0, 1.);
  let pos = select(frame.shadow0 * matrixP, frame.shadow1 * matrixP, far);
  let dim = f32(textureDimensions(shadowMaps).x);
  let uv = texUV(pos);
  let z = pos.z - select(.000021, .000092, far);
  let layer = select(0, 1, far);
  let a = vec2f(.72, .31) / dim;
  let b = vec2f(-a.y,a.x);
  return .25 * (
    textureSampleCompareLevel(shadowMaps, shadowFilter, uv+a, layer, z) +
    textureSampleCompareLevel(shadowMaps, shadowFilter, uv-a, layer, z) +
    textureSampleCompareLevel(shadowMaps, shadowFilter, uv+b, layer, z) +
    textureSampleCompareLevel(shadowMaps, shadowFilter, uv-b, layer, z));
}
fn visibility(p: vec3f, n: vec3f) -> f32 {
  if (frame.options.x <= 0.) { return 1.; }
  let near = abs((frame.shadow0 * vec4f(p,1.)).xy);
  let far = abs((frame.shadow1 * vec4f(p,1.)).xy);
  let nFade = smoothstep(.82,.99,max(near.x,near.y));
  let fFade = smoothstep(.77,.98,max(far.x,far.y));
  var first = 1.;
  var second = 1.;
  if (nFade < 1.) { first = shadowPCF(p,n,false); }
  if (nFade > 0. && fFade < 1.) { second = mix(shadowPCF(p,n,true),1.,fFade); }
  return mix(1.,mix(first,second,nFade), frame.options.x)*cloudShadow(p);
}

fn ambient(n: vec3f) -> vec3f {
  let hemi = n.y*.5 + .5;
  let sky = zenith() * .19 + frame.sky.rgb * .59 + vec3f(.016,.022,.035);
  let bounce = frame.ground.rgb * .34 + sky * .26;
  return mix(bounce, sky, hemi * (.6+.4*hemi));
}
fn direct(n: vec3f, occlusion: f32) -> vec3f {
  let warm = (1.-smoothstep(.04,.55,frame.sun.y))*frame.light.w;
  let light = frame.light.rgb * mix(vec3f(1.02),vec3f(1.51,1.31,1.14),warm);
  return light * (frame.sun.w * .31831 * sat(dot(n,frame.sun.xyz)) * occlusion);
}
fn ggxSpec(n: vec3f, v: vec3f, l: vec3f, f0: vec3f, rough: f32) -> vec3f {
  let h = normalize(v + l);
  let ndv = max(dot(n,v),.001);
  let ndl = sat(dot(n,l));
  let ndh = sat(dot(n,h));
  let a = max(.009,rough*rough);
  let aa = a*a;
  let d = aa * .31831 / max(.0000001, sq(sq(ndh) * (aa-1.) + 1.));
  let vis = .5 / max(.0001, ndl*(ndv*(1.-a)+a) + ndv*(ndl*(1.-a)+a));
  let f = mix(f0, vec3f(1.), pow5(1.-sat(dot(v,h))));
  return f * min(28.,d * vis * ndl);
}

// Shading and exposure use the same height-checked, road-aligned lamp field.
// Its two lobes model the banks on opposite sides of the track.
struct Artificial { diffuse: vec3f, spec: vec3f, daylight: f32, beam: f32 }
fn artificial(p: vec3f, n: vec3f, v: vec3f, rough: f32) -> Artificial {
  var a = Artificial(vec3f(0.), vec3f(0.), 1., 0.);
  if (frame.lampTint.x > 0.) {
    let uv = (p.xz-frame.lampRect.xy)*frame.lampRect.z;
    if (all(uv > vec2f(0.)) && all(uv < vec2f(1.))) {
      let fl = textureSampleLevel(lamps, edgeSampler, uv, 0.);
      let dh = p.y - (frame.lampHeight.x + fl.y*frame.lampHeight.y);
      let e = fl.x * smoothstep(-8.,-1.5,dh) * (1. - smoothstep(frame.lampHeight.z, frame.lampHeight.z+frame.lampHeight.w,dh));
      let ax = normalize(fl.zw*2.-1.+vec2f(.0001,0.));
      let axis = ax * frame.lampTune.x;
      let l = normalize(vec3f(axis.x, max(3.,frame.lampHeight.z - dh), axis.y));
      let l2 = l * vec3f(-1,1,-1);
      let power = frame.lampTint.rgb * e * mix(3.1,1.,frame.lampTint.w);
      let wrap = .41*(sat(dot(n,l)+.22)+sat(dot(n,l2)+.22));
      a.diffuse = power * (wrap + .036);
      if (rough < .6) {
        let h = normalize(l+v);
        let h2 = normalize(l2+v);
        let gloss = min(185.,2./max(.0001,sq(sq(rough)))-2.);
        let glint = pow(sat(dot(n,h)),gloss)+pow(sat(dot(n,h2)),gloss);
        a.spec = power * (.048+.004*gloss) * glint;
        // A bank of small fixtures reads as a long highlight across a
        // rounded shoulder. Evaluate its reflection along the lamp line.
        let ray = reflect(-v,n);
        let across = abs(dot(ax,ray.xz));
        let strip = (1.-smoothstep(.018,.056+rough*.25,abs(across-ray.y*frame.lampTune.x/max(3.,frame.lampHeight.z-dh))));
        a.spec += power * strip * smoothstep(.025,.33,ray.y) * sq(1.-rough) * .25;
      }
      if (frame.lampTune.z > 0. && n.y > .45) {
        let tangent = vec3f(-ax.y,0.,ax.x);
        let h = l+l2+2.*v;
        let streak = normalize(h-tangent*dot(h,tangent)*.96);
        let energy = pow(sat(dot(n,streak)),48.)*sq(1.-sat(dot(n,v)))*smoothstep(.35,.8,e);
        a.spec += mix(power,vec3f(luma(power)),.72)*energy*frame.lampTune.z*.195;
      }
      a.daylight = 1.-frame.lampTune.w*smoothstep(.03,.20,e)*mix(.88,1.,frame.lampTint.w);
    }
  }
  if (frame.forward.w > 0.01) {
    let rel = p - frame.car.xyz;
    let z = dot(rel, frame.forward.xyz);
    if (z > 1.5 && z < 94.) {
      let x = abs(dot(rel,frame.right.xyz));
      let y = dot(rel, cross(frame.right.xyz,frame.forward.xyz));
      let aim = .55+.069*z;
      let scale = vec2f(.51+z*.192,.40+z*.128);
      let spread = vec2f(x-aim,y-.19+z*.047)/scale;
      let spill = vec2f(x+aim,y-.19+z*.047)/scale;
      let headlight = exp(-1.6*dot(spread,spread))+.8*exp(-1.6*dot(spill,spill));
      let falloff = smoothstep(1.7,4.6,z)*(1.-smoothstep(70.,94.,z)) / (1. + z*z*.00168);
      let power = headlight * falloff * frame.forward.w;
      a.beam = power;
      a.diffuse += vec3f(1.,.945,.849) * power;
    }
  }
  return a;
}
fn worldAmbient(p: vec3f, n: vec3f, shadow: f32) -> vec3f {
  return ambient(n) * mix(.67,1.,shadow);
}
// The faces follow the six view bases in Frame.updateProbe. A small,
// roughness-dependent footprint keeps bright fixtures stable as they travel
// over clear coat. The map contains premultiplied scene colour and coverage.
fn localRadiance(ray: vec3f, rough: f32) -> vec4f {
  let a = abs(ray);
  var face = 0;
  var uv = vec2f(0.);
  if (a.x >= max(a.y,a.z)) {
    face = select(1,0,ray.x>0.);
    uv = vec2f(sign(ray.x)*ray.z,-ray.y) / a.x;
  } else if (a.y >= a.z) {
    face = select(3,2,ray.y>0.);
    uv = vec2f(ray.x,-sign(ray.y)*ray.z) / a.y;
  } else {
    face = select(5,4,ray.z>0.);
    uv = vec2f(-sign(ray.z)*ray.x,-ray.y) / a.z;
  }
  uv = uv*.5+.5;
  let d = vec2f(.73,.41)*(.003+rough*.034);
  let e = vec2f(d.y,-d.x);
  return .25*(textureSampleLevel(localMap,edgeSampler,uv+d,face,0.) +
    textureSampleLevel(localMap,edgeSampler,uv-d,face,0.) +
    textureSampleLevel(localMap,edgeSampler,uv+e,face,0.) +
    textureSampleLevel(localMap,edgeSampler,uv-e,face,0.));
}
fn reflection(p: vec3f, r: vec3f, rough: f32) -> vec3f {
  let mu = dot(r,frame.sun.xyz);
  let sky = atmosphere(r,mu) * (1.2 - .23 * rough);
  let under = frame.ground.rgb * .14 + vec3f(.017,.018,.02) * frame.light.w;
  let width = .035 + rough*.31;
  var env = mix(under, sky, smoothstep(-width, width, r.y - .055));
  let delta = p - (frame.car.xyz + vec3f(0.,.88,0.));
  let distance = length(delta);
  if (distance > 64. || rough > .75) { return env; }
  if (rough < .39 && r.y > 0.) {
    let mass = cloudCover(cloudUV(p,r)) * smoothstep(.02,.33,frame.weather.x);
    let whites = frame.light.rgb*(frame.sun.w*.14) + frame.sky.rgb*.55;
    env = mix(env,whites,mass*smoothstep(0.,.21,r.y)*(.74-rough));
  }
  let corrected = r + delta * (.086 * (1.-smoothstep(2.4,8.,distance)));
  let local = localRadiance(corrected,rough);
  let weight = (1.-smoothstep(12.,64.,distance)) * (1.-rough*.64);
  return mix(env, env*(1.-local.a)+local.rgb, weight);
}
fn detailNormal(p: vec3f, n: vec3f, uv: vec2f, detail: vec3f, scale: vec2f) -> vec3f {
  let a = dpdx(p);
  let b = dpdy(p);
  let u = dpdx(uv);
  let v = dpdy(uv);
  let nx = cross(b,n);
  let ny = cross(n,a);
  let t = nx*u.x + ny*v.x;
  let bt = nx*u.y + ny*v.y;
  let inv = inverseSqrt(max(1e-14,max(dot(t,t),dot(bt,bt))));
  let local = (detail.xy*2.-1.) * scale * inv;
  return normalize(n + t*local.x + bt*local.y);
}
// Two decorrelated projections of a filtered noise volume. A 15 cm leaf
// clump stops contributing when it becomes smaller than a pixel. Larger
// boughs retain surface relief on the way to the crossed-card transition.
fn crown(p: vec3f, footprint: f32) -> vec4f {
  let a = p.xz + p.y * vec2f(.36,-.77);
  let b = p.yx + p.z * vec2f(.51,.69);
  let coarse = textureSampleLevel(noiseTex,repeatSampler,a*(1.16/256.),max(0.,log2(footprint*1.16)));
  let s = textureSampleLevel(noiseTex,repeatSampler,(b+coarse.rg*.51)*(3.1/256.),max(0.,log2(footprint*3.1)));
  let t = textureSampleLevel(noiseTex,repeatSampler,(a+.18*s.gb)*(7.75/256.),max(0.,log2(footprint*7.75)));
  let tip = textureSampleLevel(noiseTex,repeatSampler,(b+.065*t.rb)*(17.53/256.),max(0.,log2(footprint*17.53)));
  return (coarse*.18+s*.3+t*.32+tip*.2-.5)*7.4;
}

// Independently scaled rock templates meet a continuous wall. Sample the
// deposit and the chips in world metres so identical boulders don't carry
// identical orange stripes or stretch a single UV across a large slab.
fn outcrop(in: Surface, n: vec3f, v: vec3f) -> Fragment {
  let p = in.p;
  let warp = vec3f(noise(p.xz*.19),noise(p.yz*.31),noise(p.xy*.24));
  let q = (p+.29*warp)*.223;
  let k = n*n;
  let w = k*k/max(.001,dot(k,k));
  let cx = textureSample(stone,repeatSampler,q.zy).rgb;
  let cy = textureSample(stone,repeatSampler,q.xz).rgb;
  let cz = textureSample(stone,repeatSampler,q.xy).rgb;
  let chips = cx*w.x + cy*w.y + cz*w.z;
  let a = textureSample(normalTex,repeatSampler,q.zy).xy*2.-1.;
  let b = textureSample(normalTex,repeatSampler,q.xz).xy*2.-1.;
  let c = textureSample(normalTex,repeatSampler,q.xy).xy*2.-1.;
  let detail = vec3f(0.,a.y,a.x)*w.x + vec3f(b.x,0.,b.y)*w.y + vec3f(c,0.)*w.z;
  let face = normalize(n+.62*(detail-n*dot(n,detail)));
  let layer = noise(vec2f(p.y*.38 + .013*p.z + warp.g*.34,p.x*.092+warp.r*.26));
  let rock = mix(chips,vec3f(luma(chips)),.54)*in.data.rgb*vec3f(1.69,1.58,1.46);
  let base = rock*(.69+.55*layer+.14*warp.b);
  let vis = visibility(p,n);
  let light = artificial(p,face,v,.8);
  let ao = mix(.53,1.,smoothstep(-.8,.47,n.y));
  let diffuse = light.daylight*(ao*worldAmbient(p,face,vis)+direct(face,vis))+light.diffuse;
  return output(in, fogged(base*diffuse*(1.-.33*frame.weather.z),p),1.,0.);
}

fn rejectLOD(in: Surface) -> bool {
  var fade = in.fade;
  if (has(DISSOLVE)) { fade = propFade(in.p); }
  if (fade == 0.) { return false; }
  // At a given screen pixel only one of the two LODs can survive.
  // Shadows and the reflection proxy do not depend on camera dithering.
  let noise = fract(dither(in.clip.xy)+frame.options.y*.618034);
  return noise < fade || noise >= 1.+fade;
}

@fragment fn modelFS(in: Surface, @builtin(front_facing) front: bool) -> Fragment {
  let sampleUV = in.uv;
  var albedo = mat.base.rgb * in.data.rgb;
  var emission = mat.emission.rgb;
  var alpha = mat.base.a * in.data.a;
  var rough = mat.surface.x;
  var metal = mat.surface.y;
  var ao = 1.;
  let v = normalize(frame.eye.xyz - in.p);
  var n = normalize(in.n) * select(-1.,1.,front);
  if (has(OUTCROP)) {
    let bed = outcrop(in,n,v);
    if (rejectLOD(in)) { discard; }
    return bed;
  }
  if (has(MAPPED)) {
    let texel = textureSample(albedoTex,filtered,sampleUV);
    // The procedural leaf atlas stores linear values in a tagged sRGB
    // image. Undo the decoder on that atlas only, before multiplying tint.
    let card = select(texel.rgb,pow(max(vec3f(0.),texel.rgb),vec3f(.45455)),has(LEAVES));
    albedo *= card;
    alpha *= texel.a;
    if (has(EMISSIVE_MAP)) { emission *= texel.rgb; }
  }
  if (has(NORMAL)) {
    let detail = textureSample(normalTex,filtered,sampleUV).rgb;
    n = detailNormal(in.p,n,sampleUV,detail,mat.info.zw * .72);
  }
  if (has(ORM)) {
    let factors = textureSample(ormTex,filtered,sampleUV);
    ao = mix(1., factors.r, mat.mask.x);
    rough *= mix(1., factors.g, mat.mask.y);
    metal *= mix(1., factors.b, mat.mask.z);
  }
  if (has(CUTOUT) && alpha < mat.emission.w) { discard; }
  if (rejectLOD(in)) { discard; }
  if (has(MIRROR) || (has(SIDE_MIRROR) && frame.right.w == 2.)) {
    var st = in.uv*2.-1.;
    if (has(SIDE_MIRROR)) {
      // The wings share the rear capture. Each sees only the strip on
      // its own side of the car, with a little convex edge compression.
      let side = sign(dot(in.p-frame.car.xyz,frame.right.xyz));
      st = st*vec2f(.386,.874)*(.95+.036*dot(st,st)) + vec2f(.595*side,-.11);
    }
    let view = textureSampleLevel(localMap,edgeSampler,.5-st*.5,6,0.);
    let up = cross(frame.right.xyz,frame.forward.xyz);
    let ray = normalize(-frame.forward.xyz + frame.right.xyz*(st.x*.711) + up*(st.y*.1763-.046));
    let background = mix(frame.ground.rgb*.13,skyColor(ray,in.clip.xy),smoothstep(-.06,.02,ray.y));
    let glass = (view.rgb+background*(1.-view.a))*vec3f(.66,.754,.78);
    return output(in,glass*(1.-.065*dot(st,st)),1.,.96);
  }
  if (has(WIRE)) { alpha *= 1.-smoothstep(mat.fade.x,mat.fade.y,1./in.clip.w); }
  if (has(UNLIT)) { return output(in, fogged(albedo,in.p),alpha,.45); }
  if (has(TAIL)) { emission *= in.data.rgb; }
  if (has(LEAVES)) {
    if (has(HEDGE)) {
      // The hedge sweep carries a vertex tint and a fine grass map. Add
      // independent masses at bush scale to avoid a smooth extruded wall.
      let q = in.rest.xz + in.rest.y*vec2f(.24,.57);
      let clusters = noise(q*.77)*.42 + noise(q*1.72)*.32 + noise(q*4.32)*.26;
      let mottling = smoothstep(.18,.79,clusters);
      let branch = mix(vec3f(.043,.066,.029),vec3f(.136,.172,.07),mottling);
      albedo = branch * in.data.rgb * (.73+1.4*sat(luma(albedo)*2.6));
      n = normalize(n + vec3f(0.,mottling*.65,0.));
    }
    n = normalize(mix(n,vec3f(0,1,0),mat.stock.w*.58) + v*.085);
    if (mat.stock.y > .001) {
      let footprint = 2.*frame.camY.w/(in.clip.w*frame.size.y);
      let leaves = crown(in.rest*mat.stock.z,footprint*mat.stock.z);
      let edge = 1.-smoothstep(.0,.54,sat(dot(v,n)));
      // Break up the silhouette in the same world coordinates in each
      // frame. The interior stays dense so distant stands never sparkle.
      if (leaves.a < -2.04+edge*1.3) { discard; }
      let relief = leaves.xyz - dot(leaves.xyz,n)*n;
      n = normalize(n+.69*relief*mat.stock.y);
      let fleck = clamp(leaves.w*mat.stock.y,-1.23,1.52);
      albedo *= vec3f(.91,.935,.89) * (1.+fleck*.42+.16*min(fleck,0.));
    }
  }
  let vis = visibility(in.p,n);
  let lampsHere = artificial(in.p,n,v,rough);
  if (mat.retro.x > 0.) {
    // Retroreflectors return the headlight beam. Beyond it the studs
    // should fade into the verge instead of tracing a string of LEDs.
    let response = pow(sat(dot(v,n)),mat.retro.x);
    emission *= min(in.data.rgb,vec3f(1.)) * (.34+lampsHere.beam*.79) *
      (1.+mat.retro.y*response*(.16+.84*sat(lampsHere.beam*2.7)));
  }
  let fill = worldAmbient(in.p,n,vis);
  let diffuse = (direct(n,vis) + fill) * lampsHere.daylight + lampsHere.diffuse;
  var col = albedo * diffuse * ao;
  if (has(LEAVES)) {
    // The light transmitted by a leaf is biased toward green as the
    // backlit edges of the crown move over the skyline.
    let rim = .12 + .45 * pow(sat(dot(-v,frame.sun.xyz)), 4.);
    let back = sat(dot(-n,frame.sun.xyz)*.68+.29) * vis;
    let scatter = frame.light.rgb * frame.sun.w * rim * back * mat.dry.w * vec3f(1.,1.1,.62);
    col += albedo * (zenith() * .19 + scatter);
    if (has(BILLBOARD)) { col = mix(col,albedo*(fill+direct(vec3f(0,1,0),1.)),.41); }
    return output(in, fogged(col,in.p),1.,.055);
  }
  let sun = frame.light.rgb * frame.sun.w * vis * lampsHere.daylight;
  let fresnel = pow5(1.-sat(dot(n,v)));
  let r = reflect(-v,n);
  if (has(PAINT)) {
    // Tinted base, broad flake lobe and a neutral dielectric clear coat.
    // The strongest highlights follow panel curvature, even in open sky.
    let coat = mix(.038, .74, fresnel);
    let coatRough = clamp(mat.surface.w,.045,.18);
    let env = reflection(in.p,r,coatRough) * mix(.36,1.,lampsHere.daylight);
    let flake = ggxSpec(n,v,frame.sun.xyz,albedo*.32,.29) * sun;
    let spec = ggxSpec(n,v,frame.sun.xyz,vec3f(.044),coatRough) * sun;
    // Layering keeps the highlight neutral while tinting the environment
    // seen in the metallic base. Steel and paint should never read alike.
    let facing = sat(dot(n,v));
    let lay = .37+.63*sqrt(facing);
    let tint = pow(max(albedo,vec3f(.0001)),vec3f(1.11));
    let body = tint * (diffuse*(.70*lay) + .36*env) + flake;
    let reflectedSky = env * (.78+.19*sat(r.y));
    col = mix(body,reflectedSky,coat) + spec + lampsHere.spec*.57;
    // Bright window and shoulder transitions in direct and stadium light.
    let glancing = pow5(1.-sat(dot(v,n)));
    col += (.073*sun+.13*lampsHere.diffuse) * glancing * (.2+.8*sat(r.y));
  } else if (has(GLASS)) {
    let env = reflection(in.p,r,rough) * mix(.29,1.,lampsHere.daylight);
    let f = .11 + .84*fresnel;
    col = mix(col,env*vec3f(.93,1.,1.02),f) + lampsHere.spec*.76 + ggxSpec(n,v,frame.sun.xyz,vec3f(.04),max(.055,rough))*sun;
    let interior = frame.right.w == 2. && length(in.p-frame.car.xyz) < 2.;
    alpha = select(min(.99,alpha+f*.69),min(.18,alpha*.45+f*.13),interior);
  } else if (rough < .87 || metal > .03) {
    let f0 = mix(vec3f(.04),albedo,metal);
    let env = reflection(in.p,r,rough) * mix(.53,1.,lampsHere.daylight);
    let spec = ggxSpec(n,v,frame.sun.xyz,f0,max(.08,rough));
    let f = mix(f0,vec3f(1.-rough*.62),fresnel);
    col = col * (1.-.86*metal) + spec*sun + lampsHere.spec;
    col += env * f * ao * sq(1.-.83*rough);
  }
  if (has(CAR)) {
    let tail = in.p-frame.tail.xyz;
    let spill = frame.tail.w * sq(sat(1.-dot(tail,tail)*.48)) / (.36+dot(tail,tail)*2.);
    let across = abs(dot(tail,frame.right.xyz));
    let cluster = exp(-sq((across-.66)*4.2));
    col += (albedo*.051+vec3f(.013,.009,.006))*vec3f(1.,.072,.04)*spill*(.14+cluster);
    if (frame.right.w == 2.) {
      let d = frame.cabin.xyz-in.p;
      let cabin = frame.cabin.w*sat(.45+.55*dot(normalize(d),n)) / (1.2+dot(d,d)*2.);
      col += albedo*vec3f(.61,.78,1.)*cabin;
    }
    // LEDs have a hotter inner core than their coloured lens.
    if (emission.r > max(.4,emission.b*3.)) {
      emission *= 1.+(1.-frame.light.w)*.58;
    }
    let hot = max(emission.x,max(emission.y,emission.z));
    emission += vec3f(.26,.122,.091)*smoothstep(.37,2.,hot)*hot;
  }
  var result = output(in,fogged(col+emission,in.p),alpha, min(.48,luma(emission)*.2));
  result.geometry = vec4f(n*.5+.5,0.);
  return result;
}

@fragment fn skyFS(in: Quad) -> Fragment {
  let uv = in.uv - frame.jitter.xy;
  let ray = viewRay(uv);
  let prev = frame.lastVP * vec4f(ray, 0.);
  return Fragment(vec4f(skyColor(ray,in.pos.xy),1.),vec4f(texUV(prev)-uv,frame.camZ.w,0.),vec4f(0.));
}
// Low-resolution radiance capture uses the real materials, with a much
// cheaper diffuse closure. It never samples its own render attachment.
@fragment fn probeFS(in: Surface) -> @location(0) vec4f {
  var base = mat.base.rgb * in.data.rgb;
  if (has(MAPPED)) {
    let c = textureSample(albedoTex,filtered,in.uv);
    if (c.a < mat.emission.w) { discard; }
    base *= select(c.rgb,pow(max(vec3f(0.),c.rgb),vec3f(.45455)),has(LEAVES));
  }
  let n = normalize(in.n);
  var light = ambient(n)+direct(n,1.);
  light += frame.lampTint.rgb * .26;
  var glow = mat.emission.rgb;
  if (has(TAIL)) { glow *= in.data.rgb; }
  return vec4f(min(vec3f(14.), base*light+glow),1.);
}
@fragment fn probeRoadFS(in: Surface) -> @location(0) vec4f {
  let n = normalize(in.n);
  let diffuse = ambient(n)+direct(n,.82)+frame.lampTint.rgb*.4;
  let halfWidth = max(.01,in.data.x);
  let road = in.uv*vec2f(halfWidth,1.);
  let line = markings(road.x,road.y,halfWidth,in.data.y,in.data.w,max(fwidth(road),vec2f(.001)));
  return vec4f(diffuse * (.065+select(0.,line*.41,halfWidth>1.5)),1.);
}
@fragment fn probeTerrainFS(in: Surface) -> @location(0) vec4f {
  let s = textureSampleLevel(slopes,edgeSampler,in.uv,1.).xy*2.-1.;
  let n = normalize(vec3f(s.x,sqrt(max(.01,1.-dot(s,s))),s.y));
  let meadowColor = textureSampleLevel(meadow,repeatSampler,in.p.xz*.19,5.).rgb;
  let base = mix(meadowColor*vec3f(.81,.8,.67),vec3f(.154,.127,.1),smoothstep(.2,.8,length(s)));
  return vec4f(base*(ambient(n)+direct(n,.73)+frame.lampTint.rgb*.17),1.);
}
`,w=`fn cubic(t: f32) -> vec4f {
  let t2 = t*t;
  let t3 = t2*t;
  return vec4f(2.*t2-t3-t, 2.-5.*t2+3.*t3, t+4.*t2-3.*t3, t3-t2) * .5;
}
fn rowHeight(tex: texture_2d<f32>, coord: vec2i, w: vec4f, limit: vec2i) -> f32 {
  let p = clamp(coord,vec2i(0),limit);
  return dot(w, vec4f(
    textureLoad(tex, vec2i(max(0, p.x-1),p.y), 0).r,
    textureLoad(tex, p, 0).r,
    textureLoad(tex, vec2i(min(limit.x, p.x+1),p.y), 0).r,
    textureLoad(tex, vec2i(min(limit.x, p.x+2),p.y), 0).r));
}
// Catmull-Rom interpolation matches the contact surface under the wheels.
// Retain the original far-field blend instead of stretching the map border.
fn elevation(tex: texture_2d<f32>, grid: vec2f) -> f32 {
  let lo = vec2i(floor(grid));
  let limit = vec2i(textureDimensions(tex)) - 1;
  let w = cubic(fract(grid.x));
  return dot(cubic(fract(grid.y)),vec4f(
    rowHeight(tex,lo-vec2i(0,1),w,limit),
    rowHeight(tex,lo,w,limit),
    rowHeight(tex,lo+vec2i(0,1),w,limit),
    rowHeight(tex,lo+vec2i(0,2),w,limit)));
}
@vertex fn terrainVS(v: Vertex, @builtin(instance_index) index: u32) -> Surface {
  let m = instances[index].model;
  let size = m[0].x;
  let lid = size < 2.;
  let cell = size/frame.skirt.x;
  let morph = m[1].y-1.;
  let odd = round(v.pos.xz*frame.skirt.x)%vec2f(2.);
  let xz = m[3].xz + v.pos.xz*size - odd*cell*morph;
  let weight = smoothstep(frame.grid.z,frame.grid.w,max(abs(xz.x),abs(xz.y)));
  let grid = (xz - select(-frame.grid.x,frame.options.z,lid)) / frame.skirt.w;
  var h = 0.;
  if (weight < 1.) { h = elevation(heights,grid); }
  if (weight > 0.) {
    let farGrid = (xz / frame.grid.y + .5) * vec2f(textureDimensions(farHeights)-1u);
    h = mix(h,elevation(farHeights,farGrid),weight);
  }
  h -= v.data.w * max(frame.skirt.y,size * frame.skirt.z);
  let p = vec3f(xz.x,h,xz.y);
  let uv = (grid+.5)/vec2f(textureDimensions(heights));
  return Surface(project(p),p,vec3f(0,1,0),uv,vec4f(weight,0.,0.,0.),frame.lastVP*vec4f(p,1.),0.,p);
}
// Decode IDs before interpolating. Filtering the raw integers would put
// gravel or grass between paving and natural soil even when neither is there.
fn venuePaint(base: vec3f, coord: vec2i, limit: vec2i, f: f32, grain: f32) -> vec3f {
  let code = u32(round(textureLoad(venue,clamp(coord,vec2i(0),limit),0).x*255.));
  var c = base;
  if (code == 1u) { c = vec3f(.081,.082,.08)*(.82+.34*f); }
  if (code == 2u) { c = vec3f(.30,.232,.157)*(.72+.55*f); }
  if (code == 3u) { c = vec3f(.076,.124,.038)*(.58+.67*f); }
  if (code == 4u) { c = vec3f(.212,.201,.18)*(.84+.32*f); }
  return c * select(1.,.89 + .22*grain,code != 0u);
}
fn substrate(base: vec3f, uv: vec2f, f: f32, grain: f32) -> vec3f {
  let d = vec2i(textureDimensions(venue));
  if (d.x == 1) { return base; }
  let q = uv*vec2f(d)-.5;
  let p = vec2i(floor(q));
  let blend = smoothstep(vec2f(.04),vec2f(.96),fract(q));
  let a = venuePaint(base,p,d-1,f,grain);
  let b = venuePaint(base,p+vec2i(1,0),d-1,f,grain);
  let c = venuePaint(base,p+vec2i(0,1),d-1,f,grain);
  let e = venuePaint(base,p+vec2i(1,1),d-1,f,grain);
  return mix(mix(a,b,blend.x),mix(c,e,blend.x),blend.y);
}
fn cliffColor(p: vec3f, normal: vec3f, dx: vec3f, dy: vec3f) -> vec3f {
  let w = sq(abs(normal.x))/(sq(normal.x)+sq(normal.z)+.0001);
  let x = textureSampleGrad(stone,repeatSampler,p.zy,dx.zy,dy.zy);
  let z = textureSampleGrad(stone,repeatSampler,p.xy,dx.xy,dy.xy);
  return mix(z.rgb,x.rgb,w);
}
@fragment fn terrainFS(in: Surface) -> Fragment {
  let xz = in.p.xz;
  let farWeight = in.data.x;
  let data = textureSample(slopes, edgeSampler, in.uv);
  let far = textureSample(farSlopes,edgeSampler,xz/frame.grid.y+.5);
  let buv = xz/(2.*frame.grid.x)+.5;
  let b = textureSample(biome,edgeSampler,buv);
  let s = mix(data.xy,far.xy,farWeight)*2.-1.;
  let geo = normalize(vec3f(s.x,sqrt(max(.0004,1.-dot(s,s))),s.y));
  let valley = mix(data.z,.5,farWeight);
  let angle = length(s)/max(.02,geo.y);
  let v = normalize(frame.eye.xyz-in.p);
  let dist = 1./in.clip.w;
  let street = frame.route.z;
  let p = in.p + vec3f(0.,2.7*noise(xz*.029)+3.6*noise(xz*.011),0.);
  let dx = dpdx(in.p);
  let dy = dpdy(in.p);
  let metres = 2.*dist*frame.camY.w/frame.size.y;
  let band = mat2x2f(.793,.609,-.609,.793)*xz;
  let wide = noise(band*.0125);
  let clump = noise(xz*.026+37.);
  let f = wide*.39 + clump*.31 + noise(band*.087)*.2 + noise(xz*.41)*.1;
  let fleck = textureSampleLevel(noiseTex,repeatSampler,band*(1.73/256.),max(0.,log2(metres*1.73)));
  let grain = textureSampleLevel(noiseTex,repeatSampler,xz*(7.2/256.),max(0.,log2(metres*7.2)));
  let low = 1.-smoothstep(10.,68.,p.y);
  let high = smoothstep(97.,205.,p.y);
  let slope = angle + .26*(b.y-.48) + (f-.5)*.64 + .14*(fleck.r-.5);
  let stoneWeight = smoothstep(.34,.86,slope);
  let cliff = smoothstep(.72,1.43,slope);
  // Shorter, richer growth persists in hollows even on the dry uplands.
  // Distort the boundaries at tuft scale before filtering the blade texture.
  let tussock = noise(band*.324+fleck.gb*.42+clump);
  let pasture = smoothstep(.21,.76,.53*tussock+.22*fleck.g+.25*noise(xz*.121+f));
  let drought = smoothstep(.28,.858,b.x*.58+f*.74-.15+.16*street+.042*high-.079*low
    +.26*(pasture-.5)-.088*valley);
  let grass = mix(vec3f(.042,.098,.029),vec3f(.206,.168,.069),drought);
  let dry = mix(vec3f(.087,.114,.044),vec3f(.264,.164,.078),drought);
  let soil = mix(grass,dry,street);
  let growth = textureSample(meadow, repeatSampler, .27*band+vec2f(.28*f,-.11*clump)).rgb;
  let blade = textureSample(meadow,repeatSampler,mat2x2f(.68,.73,-.73,.68)*xz*.87).rgb;
  let variation = clamp(.71+f*.58+(b.z-.5)*.34+.41*(fleck.r-.5)+.28*(pasture-.5),.43,1.49);
  let detailFade = 1.-smoothstep(27.,178.,dist);
  let straw = detailFade*clamp(.39*(grain.r-.5)+1.55*(luma(blade)-.11),-.29,.38);
  var base = soil * variation * (.71+.5*sat(luma(growth)*5.)+.13*sat(luma(blade)*5.)+straw);
  let dirt = smoothstep(.13,.74,b.w*.69+(clump-.42)*.5)*low;
  base = mix(base,vec3f(.207,.163,.098)*(.66+f*.62),dirt*.65);
  var joint = vec3f(0.);
  if (stoneWeight > .001) {
    // Interleave the game's two geological materials. Keep the wide beds
    // horizontal across projections and light the faces of the fractures.
    let rock = cliffColor(p*.165,geo,dx*.165,dy*.165);
    let q = (p + vec3f(.4*clump,.24*f,.5*wide))*.078;
    let x = textureSampleGrad(strata,repeatSampler,q.zy,dx.zy*.078,dy.zy*.078);
    let z = textureSampleGrad(strata,repeatSampler,q.xy,dx.xy*.078,dy.xy*.078);
    let nx = textureSampleGrad(relief,repeatSampler,q.zy,dx.zy*.078,dy.zy*.078).xy*2.-1.;
    let nz = textureSampleGrad(relief,repeatSampler,q.xy,dx.xy*.078,dy.xy*.078).xy*2.-1.;
    let wx = smoothstep(.18,.82,sq(geo.x)/(sq(geo.x)+sq(geo.z)+.0001));
    let bed = mix(z.rgb,x.rgb,wx);
    let strataNormal = mix(vec3f(nz,0.),vec3f(0.,nx.y,nx.x),wx);
    let bedding = .58+.81*noise(vec2f(p.y*.28+fleck.g*.14, f*5.7));
    let seam = .69+.57*noise(vec2f(p.y*.094+xz.x*.013, f*3.1));
    let weathering = smoothstep(.2,.82,f-.08*cliff+.36*(fleck.r-.5));
    let chips = textureSampleGrad(stone,repeatSampler,band*.123,dx.xz*.123,dy.xz*.123).rgb;
    let deposit = mix(mix(rock,chips,.24),bed,.59-.39*weathering);
    let mineral = mix(deposit,vec3f(luma(deposit)),.34)*vec3f(1.48,1.45,1.42)*bedding*seam;
    let edge = (luma(rock)-.103)*3.1 + (luma(bed)-.095)*1.5;
    let coverage = sat(stoneWeight+edge*4.*stoneWeight*(1.-stoneWeight));
    base = mix(base,mineral,coverage);
    joint = strataNormal*coverage*(.57+.15*cliff);
  }
  let cover = textureSampleLevel(woodland,edgeSampler,buv,0.).x*(1.-farWeight);
  let offset = frame.sun.xz * (min(16.,5./max(.22,frame.sun.y))/(2.*frame.grid.x));
  let shade = textureSampleLevel(woodland,edgeSampler,buv+offset,0.).x*(1.-farWeight);
  let forest = sat(.86*cover+.29*shade);
  base *= mix(vec3f(1.),vec3f(.51,.68,.39),forest);
  let beach = (1.-smoothstep(frame.route.w+.13,frame.route.w+1.47,p.y))*(1.-stoneWeight)*street;
  base *= 1.-.39*beach;
  base = substrate(base,in.uv,f,grain.r);
  let strength = (.169+.07*stoneWeight)*detailFade;
  let detail = vec3f(fleck.rg,grain.b)+grain.rgb-1.;
  let gradient = joint + strength*detail;
  let n = normalize(geo+gradient-geo*dot(geo,gradient));
  let vis = visibility(in.p,geo)*(1.-shade*.6*smoothstep(70.,190.,dist));
  let light = artificial(in.p,n,v,1.);
  let cavity = 1.-stoneWeight*.26*sat(length(joint)*1.73+.62*(.5-f));
  let ao = mix(1.02,.68,smoothstep(.43,.88,valley))*(1.-forest*.52)*cavity;
  let diffuse = light.daylight * (worldAmbient(in.p,n,vis)*ao + direct(n,vis)) + light.diffuse;
  var result = output(in, fogged(base * diffuse * (1.-.33*frame.weather.z),in.p),1.,0.);
  result.geometry = vec4f(geo*.5+.5,0.);
  return result;
}

@fragment fn waterFS(in: Surface) -> Fragment {
  let p = in.p;
  let v = normalize(frame.eye.xyz-p);
  let t = frame.eye.w * .56;
  // Long ripples follow the wind. Shorter crossing waves break up the
  // sun path and distort the reflections directly under moored hulls.
  let axis = frame.wind.xy;
  let flow = vec2f(dot(p.xz,axis),dot(p.xz,vec2f(-axis.y,axis.x)));
  let swell = textureSample(noiseTex,repeatSampler,(flow*vec2f(.61,.21)+vec2f(t,-t*.43))/256.).rg-.5;
  let wave = textureSample(noiseTex,repeatSampler,(flow*vec2f(2.4,.84)-vec2f(1.24*t,t*.3))/256.).ba-.5;
  let ripple = textureSample(noiseTex,repeatSampler,(p.zx*vec2f(4.1,7.63)+vec2f(t,t*2.7))/256.).rg-.5;
  let tilt = (swell*.099 + wave*.114 + ripple*.065)*(.78+.36*frame.weather.y);
  let n = normalize(vec3f(tilt.x,1.,tilt.y));
  let fresnel = .021+.95*pow5(1.-sat(dot(v,n)));
  let env = reflection(p,reflect(-v,n),.093);
  let reflected = env/(1.+.39*luma(env));
  let vis = visibility(p,n);
  let glint = ggxSpec(n,v,frame.sun.xyz,vec3f(.022),.148) * frame.light.rgb*frame.sun.w*vis;
  let depth = vec3f(.007,.086,.117) * (ambient(n)+direct(n,vis)) * (.87+.38*swell.y);
  let col = mix(depth,reflected,fresnel) + glint*.49/(1.+.17*luma(glint));
  var result = output(in,fogged(col,p),1.,.29);
  result.geometry = vec4f(n*.5+.5,.32 + .6*fresnel);
  return result;
}
`,te=`// Distances stay in track metres, including the final seam on each lap.
// Analytic coverage prevents lane paint and 14 cm grid lines from flickering.
fn stripe(d: f32, radius: f32, pixel: f32) -> f32 {
  let w = max(pixel,.001);
  return sat((min(radius,d+w*.5) - max(-radius,d-w*.5))/w);
}
fn segment(y: f32, start: f32, end: f32, pixel: f32) -> f32 {
  return stripe(y-(start+end)*.5, (end-start)*.5, pixel);
}
fn repeatMark(y: f32, pitch: f32, coverage: f32, pixel: f32) -> f32 {
  let s = (fract(y/pitch+.5)-.5)*pitch;
  return mix(stripe(s,coverage*.5,pixel),coverage/pitch,smoothstep(.35,1.05,pixel/pitch));
}
fn markings(across: f32, along: f32, hw: f32, curvature: f32, turn: f32, footprint: vec2f) -> f32 {
  let dx = footprint.x;
  let dy = footprint.y;
  let x = abs(across);
  let edge = stripe(x - (hw - .30),.075,dx);
  let bend = smoothstep(.00233, .005, abs(curvature));
  let lane = mix(stripe(across,.05,dx) * repeatMark(along,9.,3.,dy), stripe(x-.2,.05,dx),bend);
  let sd = (fract(along/frame.route.x+.5)-.5)*frame.route.x;
  let start = segment(sd,0.,.62,dy);
  let row = -sd - 7.;
  let y = fract(row/9.5)*9.5;
  let bx = abs(x - hw*.45);
  let grid = max(stripe(bx-1.1,.07,dx)*segment(y,0.,5.6,dy),
                 stripe(min(y,5.6-y),.07,dy)*stripe(bx,1.10,dx))*segment(row,-.1,56.9,dy);
  var arrow = 0.;
  if (abs(turn) >= 1.) {
    let l = abs(turn)-1.;
    let shift = across - sign(turn)*(hw*.32 + .82*sq(sat(l/15.)));
    arrow = max(stripe(shift,.20,dx)*segment(l,.6,11.,dy),
                stripe(shift,.85*(1.-sat((l-11.)/3.2)),dx)*segment(l,11.,14.2,dy));
  }
  return max(max(edge,lane*(1.-frame.route.y)), max(max(start,grid),arrow));
}
fn rubber(d: f32, width: f32, w: f32) -> f32 {
  let variance = width*width + w*w*1.6;
  return width * inverseSqrt(variance) * exp(-d*d/variance);
}
// Local occlusion depends on distance from the floor pan and tyres. Using
// track fragments keeps the penumbra attached on banks and over the crests.
fn underCars(p: vec3f, wet: f32) -> vec4f {
  var factor = 1.;
  var spill = vec3f(0.);
  for (var i = 0u; i < u32(frame.lastEye.w); i++) {
    let car = frame.cars[2u*i];
    let d = p-car.xyz;
    if (dot(d,d) > 52. || abs(d.y) > 2.2) { continue; }
    let body = frame.cars[2u*i+1u];
    let direction = normalize(body.xy);
    let z = dot(d.xz,direction);
    let x = abs(dot(d.xz,vec2f(direction.y,-direction.x)));
    let q = vec2f(x,abs(z))-body.wz;
    let gap = length(max(q,vec2f(0.)))+min(0.,max(q.x,q.y));
    let dark = .71*(1.-smoothstep(-.47,.54,gap+.08));
    let contact = vec2f(x-body.w*.86,abs(z)-body.z*.605);
    let tyre = .72*(1.-smoothstep(.07,.43,length(contact)));
    factor *= 1.-max(dark,tyre)*(1.-smoothstep(1.1,2.1,abs(d.y)));
    let tail = vec2f(x-body.w*.67,z+body.z+.23);
    let lamp = sat(car.w+.58*frame.forward.w)*mix(.12,1.,sat(wet+frame.forward.w));
    spill += vec3f(1.,.026,.004) * lamp * (.036+.089*wet) / (1.+sq(tail.x*3.4)+sq(tail.y*2.35));
  }
  return vec4f(spill,factor);
}
fn roadLight(in: Surface, n: vec3f, base: vec3f, rough: f32, film: f32) -> Fragment {
  let v = normalize(frame.eye.xyz - in.p);
  let vis = visibility(in.p,normalize(in.n));
  let lampsHere = artificial(in.p,n,v,rough);
  let sun = frame.light.rgb * frame.sun.w * vis * lampsHere.daylight;
  let diffuse = (worldAmbient(in.p,n,vis) + direct(n,vis)) * lampsHere.daylight + lampsHere.diffuse;
  let f0 = mix(.029,.046,film);
  let spec = ggxSpec(n,v,frame.sun.xyz,vec3f(f0),rough)*sun + lampsHere.spec;
  let f = .035 + .965*pow5(1.-sat(dot(v,n)));
  let r = reflect(-v,n);
  let sheen = reflection(in.p,r,rough) * lampsHere.daylight * f;
  // A dry wheel path can catch the sun at grazing angles. Keep it
  // below the lane paint and reserve mirror highlights for standing water.
  let highlight = spec*(.29+film*.78);
  let shoulder = mix(.37,5.6,smoothstep(.14,.81,film));
  let col = base * diffuse + highlight/(1.+luma(highlight)/shoulder) + sheen*(.01+.39*film);
  let contact = underCars(in.p,film);
  var result = output(in,fogged(col*contact.a+contact.rgb,in.p),1.,.08*film);
  result.geometry = vec4f(normalize(mix(normalize(in.n),n,.48))*.5+.5,smoothstep(.14,.86,film)*(.21+.53*f)*contact.a);
  return result;
}
@fragment fn tarmacFS(in: Surface) -> Fragment {
  let hw = in.data.x;
  let across = in.uv.x * hw;
  let along = in.uv.y;
  let road = vec2f(across,along);
  let px = max(fwidth(road),vec2f(.001));
  let paint = markings(across,along,hw,in.data.y,in.data.w,px);
  let dist = length(in.p-frame.eye.xyz);
  let detail = 1.-smoothstep(24.,129.,dist);
  let street = frame.route.z;

  // Shift the material coordinates in two bands to break the repeat of the
  // asphalt kit. Preserve continuous gradients over each 42 m supertile.
  let warp = textureSampleLevel(noiseTex,repeatSampler,(road*.042+17.3)/256.,0.).xy-.5;
  let warpHi = textureSampleLevel(noiseTex,repeatSampler,(road*.55+3.1)/256.,0.).xy-.5;
  let warped = road + warp*.946 + warpHi*.437;
  let dx = dpdx(warped)/42.;
  let dy = dpdy(warped)/42.;
  let tile = fract(warped/42.);
  let tex = textureSampleGrad(albedoTex,filtered,tile*47.,dx*47.,dy*47.).rgb;
  let norm = textureSampleGrad(normalTex,filtered,tile*52.,dx*52.,dy*52.).rgb;
  let orm = textureSampleGrad(ormTex,filtered,tile*61.,dx*61.,dy*61.).rgb;
  let g = mat2x2f(.951,-.309,.309,.951)*road;
  let stains = noise(g*vec2f(.25,.14)+warp*.87);
  let age = noise(road * vec2f(.077,.05)-warp*.47+31.);
  let blotch = .58*stains+.42*age;
  let chips = sat(luma(tex)*6.54);
  let aggregate = 1.+(chips-.5)*.49*(.13+.87*detail);
  let grit = textureSampleLevel(noiseTex,repeatSampler,road*vec2f(39.,53.)/256.,
      max(0.,log2(length(px)*40.))).x;
  let silt = noise(road*vec2f(1.1,1.7));
  let sideId = select(3.7,91.3,across<0.);
  let wobble = .22*(noise(vec2f(along*.09,sideId))-.5)+.08*(silt-.5);
  let toEdge = hw+wobble-abs(across);
  let shoulder = 1.-smoothstep(-.074,.042,toEdge);
  let margin = 1.-smoothstep(.0,.63+age*.28,toEdge);
  var asphalt = mix(vec3f(.057,.0555,.053),vec3f(.078,.076,.073),street);
  asphalt *= aggregate*(.835+.31*blotch)*(.9+.20*grit)*(.85+.15*orm.r);

  // The wheel paths wander independently in each lane. Polish affects
  // roughness more than albedo. Laid-down rubber also follows the apex.
  let wob = (noise(vec2f(along*.066,sideId))-.5)*.34;
  let traffic = (.23 + .66*noise(vec2f(along*.04,sideId+75.))) *
    (.72 + .28*stains + .29*(silt-.5));
  let wheel = rubber(abs(abs(across)-hw*.5-wob)-.8,.188,px.x)*traffic;
  let exit = clamp(in.data.y*900.,-.45,.45)*hw;
  let line = across-exit-.18*warp.x;
  let rubberLine = rubber(abs(line)-mix(.68,.81,street),mix(.27,.166,street),px.x);
  let track = in.data.z * rubberLine * (.64+.47*stains);
  asphalt *= 1.-.145*wheel-.35*track;

  // A sparse longitudinal joint, local repairs and irregular edge wear.
  let seam = stripe(across-.11*warp.x,.016,px.x);
  let cell = floor(along/56.);
  let seed = hash(vec2f(cell,11.));
  let slot = 5.+hash(vec2f(cell,43.))*31.;
  let repair = step(.58,seed)*segment(along-cell*56.,slot,slot+2.6+seed*4.8,px.y*5.+.16)*
    stripe(across-(hash(vec2f(cell,27.))-.5)*hw,.63+seed*.54,px.x*3.+.15);
  let scar = (seed-.5)*hw + .84*sin(along*.43+seed*6.28)+.24*sin(along*1.7)+.095*warpHi.x;
  let seal = stripe(across-scar,.024,px.x)*segment(along-cell*56.,4.,11.+seed*21.,px.y+.12)*
    (1.-street)*step(.46,seed)*detail;
  asphalt *= 1.-.096*seam*detail-.151*repair-.42*seal;
  let dust = mix(vec3f(.116,.095,.073),vec3f(.098,.091,.085),street)*(.64+.55*silt+.2*grit);
  asphalt = mix(asphalt,dust,sat(.47*margin+.57*shoulder));
  let fracture = smoothstep(.44,.67,margin*.59+.37*silt)*detail;
  let lineWear = sat(.86+.12*age+.055*grit-.27*wheel-.13*track-.27*fracture);
  let water = frame.weather.z;
  let pooled = smoothstep(.41,.78,stains*.48+age*.23+.45*margin+.21*wheel);
  let wet = water * (.52+.48*pooled);
  let marking = paint*(1.-shoulder);
  let base = mix(asphalt,vec3f(.628,.61,.56)*lineWear,marking)*(1.-.48*wet);
  var rough = mix(.76+.18*(orm.g-.5)+.105*(blotch-.5),.597,sat(wheel*.64+track*.54));
  rough = mix(rough,.52,marking);
  rough = mix(rough,.126,wet);
  let strength = (.101+.209*detail) * (1.-.92*wet) * (1.-.47*wheel);
  let n = detailNormal(in.p,normalize(in.n),road,norm,vec2f(strength));
  let polish = (.039*wheel+.027*track)*(.38+.71*age);
  return roadLight(in,n,base,rough,sat(wet+polish));
}
@fragment fn kerbFS(in: Surface) -> Fragment {
  let pitch = mix(1.4,1.,frame.route.z);
  let phase = in.uv.y + select(.5,0.,in.data.x>0.)*pitch;
  let w = fwidth(in.uv.y);
  let white = repeatMark(phase,pitch,pitch*.5,w);
  let joint = repeatMark(in.uv.y+.25,.5,.022,w);
  let uv = in.uv / mat.info.y;
  let grain = textureSample(albedoTex,filtered,uv).rgb;
  let norm = textureSample(normalTex,filtered,uv).rgb;
  let n = detailNormal(in.p,normalize(in.n),uv,norm,vec2f(.42));
  let stripeColor = mix(vec3f(.55,.029,.021),vec3f(.77,.755,.725),white);
  let base = mix(vec3f(.3,.295,.286),stripeColor,smoothstep(.08,.52,in.data.y));
  let wear = .8 + .46*luma(grain);
  return roadLight(in,n,base * wear*(1.-.53*joint),.59,frame.weather.z*.6);
}
@fragment fn vergeFS(in: Surface) -> Fragment {
  let uv = in.uv / mat.info.y;
  let gravel = textureSample(albedoTex,filtered,uv).rgb;
  let grass = textureSample(meadow, repeatSampler, in.p.xz*.19).rgb;
  let norm = textureSample(normalTex,filtered,uv).rgb;
  let n = detailNormal(in.p,normalize(in.n),uv,norm,vec2f(.51));
  let amount = smoothstep(.3,.87,in.data.x + .26*(noise(in.p.xz*2.)-.5));
  let base = mix(gravel*.68, grass,amount) * in.data.y;
  return roadLight(in,n,base,.94,.06*frame.weather.z);
}
`,ne=`// Each workgroup handles a contiguous run of one species. A shared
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
`,T=GPUShaderStage.VERTEX,E=GPUShaderStage.FRAGMENT;GPUShaderStage.COMPUTE;var D=(e,t=E,n=`float`,r=`2d`)=>({binding:e,visibility:t,texture:{sampleType:n,viewDimension:r}}),O=(e,t=`filtering`,n=E)=>({binding:e,visibility:n,sampler:{type:t}}),k=(e,t,n=`uniform`)=>({binding:e,visibility:t,buffer:{type:n}});function A(e,t,n,...r){return e.createBindGroup({label:n,layout:t,entries:r.map((e,t)=>({binding:t,resource:e}))})}function j(e,t,n,r){let i=Math.max(4,Math.ceil(n.byteLength/4)*4),a=e.createBuffer({label:t,size:i,usage:r,mappedAtCreation:!0});return new Uint8Array(a.getMappedRange()).set(new Uint8Array(n.buffer,n.byteOffset,n.byteLength)),a.unmap(),a}var M=`
struct Quad {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
}
@vertex fn quad(@builtin(vertex_index) id: u32) -> Quad {
  let uv = vec2f(f32((id << 1u) & 2u), f32(id & 2u));
  return Quad(vec4f(uv * vec2f(2, -2) + vec2f(-1, 1), 0, 1), uv);
}
`,re=class{display;repeat;clamp;road;white;normal;orm;views=new Map;filters=new Map;pending=null;device;downsample;textures=[];constructor(e){this.display=e;let t=this.device=e.device,n={minFilter:`linear`,magFilter:`linear`,mipmapFilter:`linear`};this.clamp=t.createSampler(n),this.repeat=t.createSampler({...n,addressModeU:`repeat`,addressModeV:`repeat`}),this.road=t.createSampler({...n,addressModeU:`repeat`,addressModeV:`repeat`,maxAnisotropy:8}),this.downsample=t.createShaderModule({label:`Linear mip filter`,code:M+`
      @group(0) @binding(0) var source: texture_2d<f32>;
      @group(0) @binding(1) var linear: sampler;
      @fragment fn reduce(in: Quad) -> @location(0) vec4f {
        return textureSampleLevel(source, linear, in.uv, 0.0);
      }
    `}),this.white=this.pixel(255,255,255),this.normal=this.pixel(128,128,255),this.orm=this.pixel(255,255,0)}pixel(e,t,n){return this.get(new _(new Uint8Array([e,t,n,255]),1,1))}get(e){let t=this.views.get(e);if(t)return t;let{device:n}=this,r=e.image,{width:a,height:o}=r,s=e.format===i,c=s?e.type===1015?`r32float`:`r8unorm`:e.colorSpace===`srgb`?`rgba8unorm-srgb`:`rgba8unorm`,l=!s&&e.generateMipmaps?1+Math.floor(Math.log2(Math.max(a,o))):1,u={width:a,height:o},d=n.createTexture({label:e.name||`Procedural surface`,size:u,format:c,mipLevelCount:l,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|(s?0:GPUTextureUsage.RENDER_ATTACHMENT)});if(this.textures.push(d),this.display.info.memory.textures=this.textures.length,`data`in r){let e=r.data.byteLength/o,t=new Uint8Array(r.data.buffer,r.data.byteOffset,r.data.byteLength);n.queue.writeTexture({texture:d},t,{bytesPerRow:e},u)}else n.queue.copyExternalImageToTexture({source:r,flipY:e.flipY},{texture:d},u);l>1&&this.mipChain(d);let f=d.createView();return this.views.set(e,f),f}mipChain(e){let{device:t}=this,n=this.pending??=t.createCommandEncoder({label:`Prefilter procedural textures`}),r=this.filters.get(e.format);if(!r){let n=this.downsample;r=t.createRenderPipeline({label:`Downsample `+e.format,layout:`auto`,vertex:{module:n,entryPoint:`quad`},fragment:{module:n,entryPoint:`reduce`,targets:[{format:e.format}]}}),this.filters.set(e.format,r)}let i=e.createView({baseMipLevel:0,mipLevelCount:1});for(let a=1;a<e.mipLevelCount;++a){let o=e.createView({baseMipLevel:a,mipLevelCount:1}),s=n.beginRenderPass({colorAttachments:[{view:o,loadOp:`clear`,storeOp:`store`}]});s.setPipeline(r),s.setBindGroup(0,A(t,r.getBindGroupLayout(0),`Filter source`,i,this.clamp)),s.draw(3),s.end(),i=o}}flush(){this.pending&&=(this.device.queue.submit([this.pending.finish()]),null)}dispose(){for(let e of this.textures)e.destroy();this.views.clear(),this.textures.length=0}},N={arrayStride:48,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32x4`}]},ie=class{positions;indices;format;count;bytes;lastUsed=0;pinned=!1;mapped;cursor=0;predicted=!1;constructor(e,t,n){let r=t.attributes.position,i=r.count*N.arrayStride;this.positions=e.createBuffer({label:n,size:i,usage:GPUBufferUsage.VERTEX,mappedAtCreation:!0}),this.mapped=new Float32Array(this.positions.getMappedRange());let a=t.index?.array;if(!a){a=r.count<65536?new Uint16Array(r.count):new Uint32Array(r.count);for(let e=0;e<r.count;e++)a[e]=e}a instanceof Uint32Array||a instanceof Uint16Array||(a=new Uint32Array(a)),this.indices=j(e,n+` indices`,a,GPUBufferUsage.INDEX),this.count=a.length,this.format=a instanceof Uint16Array?`uint16`:`uint32`,this.bytes=i+this.indices.size}fill(e,t=1/0){let n=this.mapped;if(!n)return!0;let{position:r,normal:i,uv:a,color:o,aRoad:s,aMark:c,aKerb:l,aVerge:u,aWind:d,aSkirt:f}=e.attributes,p=l??u,m=Math.min(r.count,this.cursor+t);for(let e=this.cursor,t=e*12;e<m;e++,t+=12)n[t]=r.getX(e),n[t+1]=r.getY(e),n[t+2]=r.getZ(e),n[t+3]=i?.getX(e)??0,n[t+4]=i?.getY(e)??1,n[t+5]=i?.getZ(e)??0,n[t+6]=a?.getX(e)??0,n[t+7]=a?.getY(e)??0,s?(n[t+8]=s.getX(e),n[t+9]=s.getY(e),n[t+10]=s.getW(e),n[t+11]=c?c.getX(e)*(1+c.getY(e)):0):p?(n[t+8]=p.getX(e),n[t+9]=p.getY(e)):(n[t+8]=o?.getX(e)??1,n[t+9]=o?.getY(e)??1,n[t+10]=o?.getZ(e)??1,n[t+11]=d?d.getX(e):f?f.getX(e):o?.itemSize===4?o.getW(e):1);return this.cursor=m,m<r.count?!1:(this.positions.unmap(),this.mapped=void 0,!0)}bind(e){e.setVertexBuffer(0,this.positions),e.setIndexBuffer(this.indices,this.format)}dispose(){this.positions.destroy(),this.indices.destroy()}},P=1024*1024,ae=16384,oe=class{ctx;display;cache=new Map;sectors=[];ahead={position:new e,tangent:new e,right:new e,halfWidth:0,banking:0,curvature:0,distance:0};approach=new e;forward=new e;nearHeading=new e;delta=new e;previous=new e(1/0,1/0,1/0);capacity;pending;used=0;fixed=0;emptyUntil=0;peak=0;prefetched=0;evicted=0;demand=0;predictedHits=0;get megabytes(){return Math.round(this.used/P)}get peakMB(){return Math.round(this.peak/P)}constructor(e,t){this.ctx=e,this.display=t,this.capacity=(e.quality.tier===`ultra`?96:e.quality.tier===`high`?72:48)*P}register(e,t,n){let r=this.sectors.find(t=>t.source===e);if(r){r.bounds.union(t);return}let i=e.attributes.position.count,a=i*N.arrayStride+(e.index?.array.byteLength??i*(i<65536?2:4));this.sectors.push({source:e,bounds:t.clone(),name:n,bytes:a})}allocate(e,t){let n=new ie(this.display.device,e,t);return this.cache.set(e,n),this.used+=n.bytes,this.peak=Math.max(this.peak,this.used),this.display.info.memory.geometries=this.cache.size,n}get(e,t,n=!1){let r=this.cache.get(e);return(!r||this.pending?.source===e)&&(r??=this.allocate(e,t),r.fill(e),this.pending?.source===e&&(this.pending=void 0),!n&&this.ctx.frame>1&&this.demand++),n&&!r.pinned&&(r.pinned=!0,this.fixed+=r.bytes),r.predicted&&(r.predicted=!1,this.predictedHits++),r.lastUsed=this.ctx.time,r}reclaim(){let e,t=this.ctx.time-10;for(let n of this.sectors){let r=this.cache.get(n.source);!r||r.pinned||n===this.pending||r.lastUsed>=t||n.bounds.distanceToPoint(this.ctx.physics.position)<280||(t=r.lastUsed,e=n)}if(!e)return;let n=this.cache.get(e.source);this.cache.delete(e.source),this.used-=n.bytes,n.dispose(),this.evicted++,this.display.info.memory.geometries=this.cache.size}predict(){let{ctx:e}=this,t=e.physics,n=t.position,r=e.race.state.lapProgress*e.road.length;e.road.sampleAt(r,this.ahead),this.ahead.position.distanceToSquared(n)>1600&&(r=e.road.projectPoint(n.x,n.z).s,e.road.sampleAt(r,this.ahead));let i=t.telemetry.speedAbs,a=(i>1?t.velocity:this.forward.set(0,0,1).applyQuaternion(t.quaternion)).dot(this.ahead.tangent)<0?-1:1,o=Math.min(780,110+i*8);e.road.sampleAt(r+o*.36*a,this.ahead),this.approach.copy(this.ahead.position),this.nearHeading.copy(this.ahead.tangent).multiplyScalar(a),e.road.sampleAt(r+o*a,this.ahead),e.camera.getWorldDirection(this.forward);let s,c=e.race.state.phase===`countdown`?635:Math.min(880,310+i*10),l=Math.cos(Math.min(1.48,Math.atan(e.camera.aspect/e.camera.projectionMatrix.elements[5])+.29)),u=this.capacity-(this.used-this.fixed);for(let e of this.sectors){if(e.bytes>u||this.cache.has(e.source))continue;let t=e.bounds,r=this.delta.subVectors(t.center,n).dot(this.forward),i=this.delta.length(),o=i+(r<-t.radius?185:15),d=this.delta.subVectors(t.center,this.approach).length(),f=this.delta.dot(this.nearHeading)+t.radius>d*l,p=this.delta.subVectors(t.center,this.ahead.position).length(),m=this.delta.dot(this.ahead.tangent)*a+t.radius>p*l,h=Math.min(o,d,p+70)-t.radius;(r+t.radius>i*l||f||m)&&(h=Math.min(h,109+.178*Math.max(0,i-t.radius))),h<c&&(c=h,s=e)}return s}prefetch(){let{ctx:e}=this;if(e.frame===0||!this.sectors.length)return;if(this.used-this.fixed>this.capacity&&e.frame%12==0&&this.reclaim(),!this.pending){if(e.frame<this.emptyUntil&&this.previous.distanceToSquared(e.physics.position)<625)return;this.previous.copy(e.physics.position);let t=this.predict();if(!t){this.emptyUntil=e.frame+16;return}this.pending=t,this.allocate(t.source,t.name)}let{source:t}=this.pending,n=this.cache.get(t);n.fill(t,ae)&&(n.lastUsed=e.time,n.predicted=!0,this.pending=void 0,this.prefetched++)}dispose(){for(let e of this.cache.values())e.dispose();this.cache.clear(),this.pending=void 0,this.sectors.length=0}},se={arrayStride:4,stepMode:`instance`,attributes:[{shaderLocation:4,offset:0,format:`uint32`}]},F=`rgba16float`,I=`depth32float`,L=function(e){return e[e.Opaque=0]=`Opaque`,e[e.TwoSided=1]=`TwoSided`,e[e.Mirrored=2]=`Mirrored`,e[e.Line=3]=`Line`,e[e.Glass=4]=`Glass`,e[e.GlassFront=5]=`GlassFront`,e[e.Additive=6]=`Additive`,e[e.Road=7]=`Road`,e[e.Kerb=8]=`Kerb`,e[e.Verge=9]=`Verge`,e[e.Terrain=10]=`Terrain`,e[e.Water=11]=`Water`,e[e.Foliage=12]=`Foliage`,e[e.Sky=13]=`Sky`,e[e.Probe=14]=`Probe`,e[e.ProbeRoad=15]=`ProbeRoad`,e[e.ProbeTerrain=16]=`ProbeTerrain`,e[e.ProbeTrees=17]=`ProbeTrees`,e[e.Shadow=18]=`Shadow`,e[e.CutoutShadow=19]=`CutoutShadow`,e[e.GroundShadow=20]=`GroundShadow`,e[e.TreeShadow=21]=`TreeShadow`,e[e.LeafShadow=22]=`LeafShadow`,e}({});async function R(e,t,n){let r=e.createShaderModule({label:t,code:n}),i=(await r.getCompilationInfo()).messages.filter(e=>e.type===`error`);if(i.length){let e=n.split(`
`);throw Error(t+`
`+i.slice(0,8).map(t=>t.lineNum+`: `+t.message+`
  `+e[t.lineNum-1]).join(`
`))}return r}var ce=class{display;view;surface;fields;lighting;render=[];cull;ready;constructor(e){this.display=e;let t=e.device;this.view=t.createBindGroupLayout({label:`Camera and instance streams`,entries:[k(0,T|E),k(1,T,`read-only-storage`),k(2,T,`read-only-storage`)]}),this.surface=t.createBindGroupLayout({label:`Surface`,entries:[k(0,T|E),D(1),D(2),D(3),O(4)]}),this.fields=t.createBindGroupLayout({label:`Height, biome and surface fields`,entries:[D(0,T,`unfilterable-float`),D(1,T,`unfilterable-float`),D(2),D(3),D(4),D(5),D(6),D(7),D(8),O(9),O(10),D(11),D(12),D(13)]}),this.lighting=t.createBindGroupLayout({label:`Light and shadow`,entries:[D(0,E,`depth`,`2d-array`),O(1,`comparison`),D(2),D(3,E,`float`,`2d-array`)]}),this.ready=this.compile()}async compile(){let e=this.display.device,[t,n]=await Promise.all([R(e,`Forward shading`,[S,M,C,ee,w,te].join(`
`)),R(e,`Visibility`,S+ne)]),r=[this.view,this.surface,this.fields],i=e.createPipelineLayout({bindGroupLayouts:[...r,this.lighting]}),a=e.createPipelineLayout({bindGroupLayouts:r}),o=[],s=(n,r,s,c,l=`back`)=>{let u=n>=18,d=n>=14&&n<18,f=n===4||n===5||n===6||n===3,p=n===13,m=u?[]:d?[{format:F}]:[{format:F,blend:f?{color:{srcFactor:`src-alpha`,dstFactor:n===6?`one`:`one-minus-src-alpha`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`}}:void 0},{format:F,writeMask:f?0:15},{format:`rgba8unorm`,writeMask:f?0:15}];o.push(e.createRenderPipelineAsync({label:r,layout:u||d?a:i,vertex:{module:t,entryPoint:s,buffers:p?[]:s===`plantVS`?[N,se]:[N]},primitive:{topology:n===3?`line-list`:`triangle-list`,cullMode:p?`none`:l,frontFace:n===2?`cw`:`ccw`},depthStencil:{format:I,depthCompare:u?`less`:p?`greater-equal`:`greater`,depthWriteEnabled:!f&&!p,depthBias:+!!u,depthBiasSlopeScale:u?1.15:0},fragment:c?{module:t,entryPoint:c,targets:m}:void 0}).then(e=>{this.render[n]=e}))};s(0,`Solid`,`modelVS`,`modelFS`),s(1,`Two-sided`,`modelVS`,`modelFS`,`none`),s(2,`Mirrored wheels`,`modelVS`,`modelFS`),s(3,`Catenaries`,`modelVS`,`modelFS`,`none`),s(4,`Transparent`,`modelVS`,`modelFS`,`none`),s(5,`Single-layer glass`,`modelVS`,`modelFS`),s(6,`Lamp glows`,`modelVS`,`modelFS`,`none`),s(7,`Tarmac`,`roadVS`,`tarmacFS`),s(8,`Kerbs`,`roadVS`,`kerbFS`),s(9,`Verges`,`roadVS`,`vergeFS`),s(10,`Landscape`,`terrainVS`,`terrainFS`),s(11,`Harbour`,`modelVS`,`waterFS`),s(12,`Vegetation`,`plantVS`,`modelFS`,`none`),s(13,`Sky`,`quad`,`skyFS`),s(14,`Reflection scenery`,`modelVS`,`probeFS`,`none`),s(15,`Reflection road`,`roadVS`,`probeRoadFS`),s(16,`Reflection terrain`,`terrainVS`,`probeTerrainFS`),s(17,`Reflection canopy`,`plantVS`,`probeFS`,`none`),s(18,`Cast`,`modelVS`,null,`none`),s(19,`Cutout cast`,`modelVS`,`alphaShadow`,`none`),s(20,`Terrain cast`,`terrainVS`,null),s(21,`Tree cast`,`plantVS`,null,`none`),s(22,`Leaves cast`,`plantVS`,`alphaShadow`,`none`),o.push(e.createComputePipelineAsync({label:`Compact scenery`,layout:`auto`,compute:{module:n,entryPoint:`compact`}}).then(e=>{this.cull=e})),await Promise.all(o),this.display.info.programs.push(...this.render,this.cull)}},z=new s().set(1,0,0,0,0,1,0,0,0,0,-.5,.5,0,0,0,1),le=new s().set(1,0,0,0,0,1,0,0,0,0,.5,.5,0,0,0,1),B=320,V=class{radius;reach;resolution;vp=new s;frustum=new a;camera;aim=new e;position=new e;light=new e;view=new s;clip=new s;dirty=!0;constructor(e,t,n){this.radius=e,this.reach=t,this.resolution=n,this.camera=new o(-e,e,e,-e,.2,900)}update(e,t,n){let r=e.getWorldDirection(this.aim).multiplyScalar(this.reach).add(e.position);if(this.dirty=n||this.light.dot(t)<.99999||r.distanceToSquared(this.position)>(.08*this.radius)**2,!this.dirty)return;this.position.copy(r),this.light.copy(t);let i=this.camera;i.position.copy(r).addScaledVector(t,450),i.lookAt(r),i.updateMatrixWorld(),this.view.copy(i.matrixWorldInverse);let a=this.view.elements,o=2*this.radius/this.resolution;a[12]=Math.round(a[12]/o)*o,a[13]=Math.round(a[13]/o)*o,this.clip.multiplyMatrices(i.projectionMatrix,this.view),this.frustum.setFromProjectionMatrix(this.clip),this.vp.multiplyMatrices(le,this.clip)}};function H(e,t){let n=0,r=1;for(;e>0;e=Math.floor(e/t))r/=t,n+=e%t*r;return n-.5}var U=class{device;ctx;env;data=new Float32Array(B*10);probeCamera=new n(90,1,.14,155);mirror=new n(20,.205/.051,.2,155);probeMatrix=new s;look=new e;probeFrusta=Array.from({length:7},()=>new a);probeOrigin=new e;probeFaces=0;face=0;lastProbe=new e(1/0,1/0,1/0);buffer;view=new s;frustum=new a;lastVP=new s;inverse=new s;vector=new e;lastEye=new e;lastRotation=new y;venue=h();mode=-1;previousTime=-1;previousSun=new e;previousWeather=-1;previousExposure=-1;previousShadow=!1;cabin;tail;cascades;shadow=!1;history=!1;reset=!0;serial=0;constructor(e,t,n,r,i,a){this.device=e,this.ctx=t,this.env=n,this.buffer=e.createBuffer({label:`View and lights`,size:this.data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.cascades=[new V(30,15,i),new V(146,87,i)],this.data.set([t.road.length,+(this.venue.style===`circuit`),+(this.venue.street===!0),a??-999],112),this.data.set([r.extent,r.root,r.farStart,r.farEnd],148),this.data.set([r.divisions,r.skirtMin,r.skirtFrac,r.cell],152),this.data[158]=r.lidOrigin,t.vehicleModel.object.traverse(e=>{e instanceof v&&(e.color.r>e.color.b?this.tail=e:this.cabin=e)})}updateProbe(e,t){let{data:n,probeCamera:r,probeOrigin:i,ctx:a}=this;i.copy(a.physics.position),i.y+=.88;let o=e||this.lastProbe.distanceToSquared(i)>25;this.lastProbe.copy(i),this.probeFaces=o?63:t&&this.serial&1?0:1<<this.face,this.mode===2&&(this.probeFaces|=64),i.toArray(n,248),n[251]=this.probeFaces,n[252]=1/this.cascades[0].radius,n[253]=1/this.cascades[1].radius,n[254]=+this.cascades[1].dirty,n[255]=r.far,this.probeFaces&63&&(this.face=(this.face+1)%6);for(let e=0;e<6;e++){if(!(this.probeFaces&1<<e))continue;let t=e%2?-1:1;this.look.set(0,0,0).setComponent(e>>1,t).add(i),e>>1==1?r.up.set(0,0,t):r.up.set(0,1,0),r.position.copy(i),r.lookAt(this.look),r.updateMatrixWorld(),this.writeProbe(r,e)}this.probeFaces&64&&(this.mirror.position.copy(i),this.mirror.quaternion.copy(a.physics.quaternion),this.mirror.rotateX(-.046),this.mirror.updateMatrixWorld(),this.writeProbe(this.mirror,6))}writeProbe(e,t){let n=this.data;this.probeMatrix.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this.probeFrusta[t].setFromProjectionMatrix(this.probeMatrix),this.probeMatrix.premultiply(z);let r=(3+t)*B;n.copyWithin(r,0,B),this.probeMatrix.toArray(n,r),e.position.toArray(n,r+80),n[r+108]=n[r+109]=0}footprints(){let{ctx:e,data:t}=this,{bodies:n,racers:r}=e.traffic;t.copyWithin(176,136,140),t[180]=t[140],t[181]=t[142],t[182]=2.21,t[183]=.94;let i=1;if(n)for(let a of n){let n=r[a.racerIndex]?.worldPosition;if(!n||n.distanceToSquared(e.camera.position)>15625)continue;let o=176+8*i;if(t[o]=a.x,t[o+1]=n.y,t[o+2]=a.z,t[o+3]=0,t[o+4]=Math.sin(a.headingY),t[o+5]=Math.cos(a.headingY),t[o+6]=a.halfLength,t[o+7]=a.halfWidth,++i===8)break}t[175]=i}binding(e=0){return{buffer:this.buffer,offset:e*B*4,size:B*4}}update(e,t,n,r,i){let{ctx:a,env:o,data:s}=this,c=a.camera,l=o.state,d=a.physics;c.updateMatrixWorld(),this.view.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),this.frustum.setFromProjectionMatrix(this.view),this.view.premultiply(z);let f=performance.now();this.history=!this.reset&&this.mode===a.cameraRig.mode&&f-this.previousTime<130&&c.position.distanceToSquared(this.lastEye)<100&&Math.abs(c.quaternion.dot(this.lastRotation))>.965&&l.sunDirection.dot(this.previousSun)>.995&&Math.abs(this.previousWeather-l.rain)<.12&&Math.abs(this.previousExposure-l.exposure)<l.exposure*.15,this.reset=!1,this.mode=a.cameraRig.mode,this.previousTime=f,this.previousSun.copy(l.sunDirection),this.previousWeather=l.rain,this.previousExposure=l.exposure,this.shadow=l.sunIntensity>.075&&l.sunDirection.y>.012,this.shadow&&(this.cascades[0].update(c,l.sunDirection,!0),this.cascades[1].update(c,l.sunDirection,!this.previousShadow||!this.history||this.serial%4==0)),this.previousShadow=this.shadow,this.view.toArray(s,0),(this.history?this.lastVP:this.view).toArray(s,16),this.inverse.copy(this.view).invert().toArray(s,32),this.cascades[0].vp.toArray(s,48),this.cascades[1].vp.toArray(s,64),c.position.toArray(s,80),s[260]=s[83],a.paused||(s[83]=a.time),(!this.history||s[83]-s[260]>.1)&&(s[260]=s[83]),s[261]=+a.quality.ssao,s[262]=+a.quality.depthOfField,s[263]=+a.quality.bloom,l.sunDirection.toArray(s,84),s[87]=l.sunIntensity,l.sunColor.toArray(s,88),s[91]=l.daylight,l.skyColor.toArray(s,92),s[95]=l.exposure,l.groundColor.toArray(s,96),s[99]=l.fogDensity,s[100]=l.cloudCover,s[101]=l.rain,s[102]=a.road.surfaceWetness??o.wetness,s[103]=l.windSpeed,s[104]=e,s[105]=t,s[106]=n,s[107]=r;let p=this.serial%16+1;s[108]=H(p,2)/e,s[109]=H(p,3)/t,s[110]=+this.history,s[111]=i,s[116]=Math.sin(l.windDirection),s[117]=Math.cos(l.windDirection),s[118]=d.telemetry.speedAbs,s[119]=a.quality.motionBlur?Math.min(1,d.telemetry.speedAbs/60):0;let h=o.floodLighting;h.hdFloodRect.value.toArray(s,120),h.hdFloodY.value.toArray(s,124),h.hdFloodTint.value.toArray(s,128),s[131]=h.hdBoreView.value,h.hdFloodTune.value.toArray(s,132),d.position.toArray(s,136),s[139]=d.telemetry.brake,this.vector.set(0,0,1).applyQuaternion(d.quaternion).toArray(s,140),s[143]=Math.max(1-l.daylight,l.rain*.65,(1-u.smoothstep(l.sunDirection.y,.03,.25))*.6),this.vector.set(-1,0,0).applyQuaternion(d.quaternion).toArray(s,144),s[147]=this.mode,s[156]=this.shadow?1-l.cloudCover*l.cloudCover*.35-l.rain*.15:0,s[157]=this.serial,s[159]=c.near;let g=c.matrixWorld.elements,_=c.projectionMatrix.elements;for(let e=0;e<12;e++)s[160+e]=g[e];s[163]=1/_[0],s[167]=1/_[5],s[171]=c.far,(this.history?this.lastEye:c.position).toArray(s,172),this.footprints();let{uCloudDrift:v,uCloudScale:y}=m;if(s[256]=v.value.x/y.value,s[257]=v.value.y/y.value,this.tail&&(this.tail.getWorldPosition(this.vector).toArray(s,240),s[243]=this.tail.intensity),this.cabin&&(this.cabin.getWorldPosition(this.vector).toArray(s,244),s[247]=this.cabin.intensity),this.lastVP.copy(this.view),this.lastEye.copy(c.position),this.lastRotation.copy(c.quaternion),this.shadow)for(let e=0;e<2;e++){let t=(e+1)*B;s.copyWithin(t,0,B),this.cascades[e].vp.toArray(s,t),s[t+108]=s[t+109]=0}this.updateProbe(!this.history&&this.serial!==1,e<.81*n),this.device.queue.writeBuffer(this.buffer,0,s),this.serial++}dispose(){this.buffer.destroy()}},W={tarmac:`asphalt`,kerb:`kerb`,verge:`gravel`},ue=class{device;cache;layout;scatter;all=new Map;stride;data;buffer;constructor(e,t,n,r){this.device=e,this.cache=t,this.layout=n,this.scatter=r,this.stride=Math.max(192,e.limits.minUniformBufferOffsetAlignment)/4,this.data=new Float32Array(this.stride*512),this.buffer=e.createBuffer({label:`Materials`,size:this.data.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})}get(e,t,n){let r=this.all.get(e);if(r)return r;let i=d(e),a=i?.source??e,o=a.name||t.name,s=W[o]?f.surface(W[o]):null,c=s?.map??a.map,l=s?.normalMap??a.normalMap,u=s?.ormMap??a.roughnessMap??a.metalnessMap??a.aoMap,p=this.all.size,m=this.stride*p;if(m>=this.data.length)throw Error(`Material table exhausted`);let{cache:h}=this,g=!!a.vertexColors|(c?4:0)|(l?8:0)|(u?16:0)|(a.emissiveMap?256:0);(a.type===`MeshBasicMaterial`||a.type===`LineBasicMaterial`)&&(g|=2),n&&(g|=32768,(o===`rivalPaint`||a.clearcoat>.6&&a.metalness>.5&&!c)&&(g|=32),a.transparent&&!(g&2)&&(g|=64),o===`rivalTailLamp`&&(g|=128),o===`cockpit.rear`&&(g|=262144),o===`cockpit.side`&&(g|=524288)),a.alphaTest>0&&(g|=65536),o===`sc.rock`&&(g|=131072);let _=this.scatter.renderSettings(a);if(_&&((_.windMul||_.warp||_.shrink)&&(g|=512),_.family!==`solid`&&(g|=2048),o.includes(`billboard`)&&(g|=1024),this.data.set([_.fadeIn0,_.fadeIn1,_.fadeOut0,_.fadeOut1,_.windMul,_.warp??0,+_.shrink,_.dryBias??0,..._.dry,_.translucency,_.leafVariant?1:_.coniferVariant?2:0,_.leafDetail??0,_.leafDetailScale??1,_.flattenUp],m+24)),o===`props.hedge`&&(g|=1050624,this.data.set([.48,0,1.04,.97,.56],m+35)),i?.fade){let{mode:e,start:t,end:n}=i.fade;g|=e===`shrink`?2097152:e===`wire`?8388608:4194304,this.data.set([t,n],m+24)}this.data[m+40]=i?.retro?.power??0,o===`props.flag`&&(g|=4096),o.includes(`turbineRotors`)&&(g|=8192),o===`props.crowd`&&(g|=16384);let v={material:a,offset:m,id:p,flags:g,retro:i?.retro?.gain,tile:s?.tileMetres||1,mappedMetal:!!(a.metalnessMap||s),mappedRoughness:!!(a.roughnessMap||s),mappedAO:!!(a.aoMap||s),group:A(this.device,this.layout,o||`Body material`,{buffer:this.buffer,offset:m*4,size:192},c?h.get(c):h.white,l?h.get(l):h.normal,u?h.get(u):h.orm,c?.wrapS===1001?h.clamp:s?h.road:h.repeat)};return this.all.set(e,v),v}update(){let e=this.data;for(let t of this.all.values()){let n=t.offset,r=t.material,i=r.color,a=r.emissive;e[n]=i?.r??1,e[n+1]=i?.g??1,e[n+2]=i?.b??1,e[n+3]=r.opacity,e[n+4]=r.roughness??1,e[n+5]=r.metalness??0,e[n+6]=r.clearcoat??0,e[n+7]=r.clearcoatRoughness??0,e[n+8]=a?a.r*r.emissiveIntensity:0,e[n+9]=a?a.g*r.emissiveIntensity:0,e[n+10]=a?a.b*r.emissiveIntensity:0,e[n+11]=r.alphaTest,e[n+12]=t.flags,e[n+13]=t.tile,e[n+14]=r.normalScale?.x??1,e[n+15]=r.normalScale?.y??1,e[n+16]=r.map?.repeat.x??1,e[n+17]=r.map?.repeat.y??1,e[n+18]=r.map?.offset.x??0,e[n+19]=r.map?.offset.y??0,e[n+20]=+!!t.mappedAO,e[n+21]=+!!t.mappedRoughness,e[n+22]=+!!t.mappedMetal,e[n+23]=r.polygonOffset?r.polygonOffsetUnits:0,e[n+41]=t.retro?.value??0}this.device.queue.writeBuffer(this.buffer,0,e,0,this.all.size*this.stride)}dispose(){this.buffer.destroy(),this.all.clear()}},G=4,de=class{display;pipes;matrices;canopy;runs;groups=0;visible;commands;clear;readback;pending=!1;bindings;draws=[];sampledTris=new Float64Array(G);visibleInstances=0;candidates;constructor(e,t,n,r,i,a,o){this.display=e,this.pipes=t;let s=e.device,c=r.takeRenderSources();this.canopy=fe(c,o);let l=new Map,u=0,d=0;for(let e of c){let t=e.matrices;l.has(t)||(l.set(t,u),u+=t.length/16),d+=t.length/16,this.groups+=Math.ceil(t.length/1024)}let f=new Float32Array(Math.max(1,u)*16);for(let[e,t]of l)f.set(e,t*16);this.candidates=u,this.matrices=j(s,`Species transforms`,f,GPUBufferUsage.STORAGE);let p=new Uint32Array(12*Math.max(1,this.groups)),m=new Float32Array(p.buffer),h=0,g=0;for(let e of c){let t=l.get(e.matrices),n=e.matrices.length/16,o=t+n,s=this.draws.length,c=.3,u=e.meshes[0],d=u.name,f=r.renderSettings(Array.isArray(u.material)?u.material[0]:u.material),_=d.includes(`.l1.`),v=_||d.startsWith(`rock`)||d.startsWith(`bush`),y=e.meshes.some(e=>e.castShadow);for(let t of e.meshes){let e=t.geometry;e.boundingSphere||e.computeBoundingSphere(),c=Math.max(c,e.boundingSphere.center.length()+e.boundingSphere.radius);let n=a.get(e,t.name,!0),r=i.get(Array.isArray(t.material)?t.material[0]:t.material,t,!1);this.draws.push({geo:n,surface:r,offset:h*4,command:this.draws.length*20,reflects:v,casts:t.castShadow||t.name.endsWith(`.l0.bark`),shadow:r.material.alphaTest>0?L.LeafShadow:L.TreeShadow})}for(let n=t;n<o;n+=64)p[g]=n,p[g+1]=o,p[g+2]=h,p[g+3]=s,m[g+4]=e.near,m[g+5]=e.range,p[g+6]=e.meshes.length|y<<8|v<<9|_<<10|d.includes(`.l0.`)<<11,m[g+7]=c,m[g+8]=f?.fadeIn0??-2,m[g+9]=f?.fadeIn1??-1,m[g+10]=f?.fadeOut0??e.range-1,m[g+11]=f?.fadeOut1??e.range,g+=12;h+=n}this.runs=j(s,`LOD runs`,p,GPUBufferUsage.STORAGE);let _=5*Math.max(1,this.draws.length),v=new Uint32Array(_*G);for(let e=0;e<G;e++)for(let t of this.draws)v[e*_+t.command/4]=t.geo.count;this.clear=j(s,`Indirect templates`,v,GPUBufferUsage.COPY_SRC),this.commands=s.createBuffer({label:`Scenery draws`,size:v.byteLength,usage:GPUBufferUsage.INDIRECT|GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),this.visible=s.createBuffer({label:`Visible plant IDs`,size:Math.max(1,d)*4*G,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.VERTEX}),this.bindings=A(s,t.cull.getBindGroupLayout(0),`Visibility inputs`,n.binding(),{buffer:this.matrices},{buffer:this.runs},{buffer:this.visible},{buffer:this.commands}),this.readback=s.createBuffer({label:`Sampled scenery stats`,size:v.byteLength,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST})}cull(e,t){e.copyBufferToBuffer(this.clear,0,this.commands,0,this.commands.size);let n=e.beginComputePass({label:`Scenery visibility`,timestampWrites:t});n.setPipeline(this.pipes.cull),n.setBindGroup(0,this.bindings),n.dispatchWorkgroups(this.groups),n.end()}draw(e,t){let n=t===3,r=t===1||t===2,i=this.visible.size/G*t,a=this.commands.size/G*t,o=this.display.info.render,s=-1;for(let t of this.draws){if(r&&!t.casts||n&&!t.reflects)continue;let c=n?L.ProbeTrees:r?t.shadow:L.Foliage;c!==s&&e.setPipeline(this.pipes.render[s=c]),e.setBindGroup(1,t.surface.group),t.geo.bind(e),e.setVertexBuffer(1,this.visible,i+t.offset),e.drawIndexedIndirect(this.commands,a+t.command),o.calls++}o.triangles+=this.sampledTris[t]}sample(e){return this.pending?!1:(e.copyBufferToBuffer(this.commands,0,this.readback,0,this.readback.size),this.pending=!0,!0)}collect(){this.readback.mapAsync(GPUMapMode.READ).then(()=>{let e=new Uint32Array(this.readback.getMappedRange());this.sampledTris.fill(0),this.visibleInstances=0;let t=-1;for(let n=0;n<G;n++){let r=n*e.length/G;for(let i of this.draws){if(n===3?!i.reflects:n>0&&!i.casts)continue;let a=e[r+i.command/4+1];n===0&&t!==i.offset&&(this.visibleInstances+=a),t=i.offset,this.sampledTris[n]+=a*i.geo.count/3}}this.readback.unmap()}).catch(()=>{}).finally(()=>{this.pending=!1})}dispose(){this.canopy.dispose(),this.matrices.destroy(),this.runs.destroy(),this.visible.destroy(),this.clear.destroy(),this.commands.destroy(),this.readback.destroy()}};function fe(e,t){let n=1536,r=n/(2*t),a=new Uint8Array(n*n);for(let{meshes:t,matrices:i}of e){if(!t[0]?.name.includes(`.billboard`))continue;let e=t[0].geometry;e.boundingBox||e.computeBoundingBox();let o=e.boundingBox,s=Math.max(o.max.x-o.min.x,o.max.z-o.min.z),c=Math.min(7,Math.max(3,s*.68))*r;for(let e=0;e<i.length;e+=16){let t=i[e+12]*r+(n-1)*.5,o=i[e+14]*r+(n-1)*.5,s=Math.max(1.02,Math.min(5,c*Math.hypot(i[e],i[e+1],i[e+2]))),l=1/(s*s),u=Math.max(0,Math.ceil(t-s)),d=Math.min(n-1,Math.floor(t+s)),f=Math.max(0,Math.ceil(o-s)),p=Math.min(n-1,Math.floor(o+s));for(let e=f;e<=p;e++)for(let r=u;r<=d;r++){let i=((r-t)**2+(e-o)**2)*l;if(i>=1)continue;let s=r+e*n;a[s]+=(255-a[s])*(1-i)*.94}}}let o=new _(a,n,n,i);return o.name=`Canopy coverage`,o}var K=36,q=1,J=2,Y=4,X=8;function pe(e,t){return t.name===`tarmac`?L.Road:t.name===`kerb`?L.Kerb:t.name===`verge`?L.Verge:t.name===`terrain`||t.name===`terrainDistant`?L.Terrain:t.name===`harbourWater`?L.Water:`isLineSegments`in e?L.Line:t.transparent?t.blending===2?L.Additive:t.side===0?L.GlassFront:L.Glass:t.side===2?L.TwoSided:L.Opaque}function me(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function he(e,t){return e.mesh.renderOrder-t.mesh.renderOrder||t.depth-e.depth}function ge(e){let t=new Uint8Array(256*256*4),n=r(11931);for(let e=0;e<t.length;e++)t[e]=n()*256;let i=new _(t,256,256);return i.name=`Atmosphere noise`,i.generateMipmaps=!0,e.get(i)}var _e=class{ctx;display;pipes;sources;effects;cache;materials;items=[];tiles=[];transparent=[];objects=new Float32Array(65536*K);instances;views;heights;lid;lighting;maps;layers;probe;probeDepth;probeZ;faces;cursor=0;lastTile=0;model=new s;tint=new l;cameraForward=new e;delta=new e;frame;scenery;stream;constructor(e,t,n,r,i){this.ctx=e,this.display=t,this.pipes=n,this.sources=r,this.effects=i;let{env:a,terrain:o,scatter:s,props:c}=r,l=t.device,u=this.cache=new re(t),d=this.stream=new oe(e,t);this.materials=new ue(l,u,n.surface,s);let p=o.renderFields(),m=Math.min(e.quality.shadowMapSize,1536);this.frame=new U(l,e,a,p,m,o.seaLevelY),this.scenery=new de(t,n,this.frame,s,this.materials,d,p.extent),this.instances=l.createBuffer({label:`Object transform history`,size:this.objects.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.views=[0,1,2,3,4,5,6,7,8,9].map(e=>A(l,n.view,`View `+e,this.frame.binding(e),{buffer:this.instances},{buffer:this.scenery.matrices}));let h=ge(u),g=u.get(f.surface(`grass`).map),_=u.get(f.surface(`rock`).map),v=f.surface(`cliff`),y=u.get(v.map),b=u.get(v.normalMap),x=(e,t,r)=>A(l,n.fields,`Terrain`,u.get(e),u.get(p.far),u.get(t),u.get(p.farData),u.get(p.biome),u.get(r),g,_,h,u.repeat,u.clamp,u.get(this.scenery.canopy),y,b);this.heights=x(p.height,p.data,p.surface),this.lid=p.lid.length?x(p.lid[0],p.lid[1],p.lid[2]):this.heights,this.maps=l.createTexture({label:`Sun cascades`,size:[m,m,2],format:`depth32float`,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}),this.layers=[0,1].map(e=>this.maps.createView({dimension:`2d`,baseArrayLayer:e,arrayLayerCount:1}));let S=e.quality.tier===`low`||e.quality.tier===`medium`?128:256,C=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING;this.probe=l.createTexture({label:`Local reflections`,size:[S,S,7],format:`rgba16float`,usage:C}),this.probeDepth=l.createTexture({label:`Probe depth`,size:[S,S],format:`depth32float`,usage:C}),this.probeZ=this.probeDepth.createView(),this.faces=[0,1,2,3,4,5,6].map(e=>this.probe.createView({dimension:`2d`,baseArrayLayer:e,arrayLayerCount:1})),this.lighting=A(l,n.lighting,`Lights`,this.maps.createView({dimension:`2d-array`}),l.createSampler({compare:`less-equal`,minFilter:`linear`,magFilter:`linear`}),u.get(a.floodLighting.hdFloodMap.value),this.probe.createView({dimension:`2d-array`})),e.scene.updateMatrixWorld(!0),this.addGroup(e.vehicleModel.object,0),this.addGroup(e.traffic.object,1),this.addGroup(e.road.object,2),this.addGroup(c,4),this.addGroup(s.object,5),this.collectTerrain(),i.attach(r.effects,this.frame,u),u.flush()}addGroup(e,t){e.traverse(e=>{if(!(`isMesh`in e||`isLineSegments`in e))return;let n=e;if(t===5){let e=n.material;if(e.name!==`sc.grass`&&e.name!==`sc.sward`)return}if(`isBatchedMesh`in n){let e=n;for(let r=0;r<e.instanceCount;r++)this.add(n,t,e,r)}else this.add(n,t)})}collectTerrain(){let e=this.sources.terrain.object.children;for(;this.lastTile<e.length;this.lastTile++){let t=e[this.lastTile];`isMesh`in t&&this.add(t,3)}}add(e,n,r,i=-1){let a=e.geometry;if(!a.attributes.position?.count)return;let o=`isInstancedMesh`in e?e:void 0,c=e.name===`shadowProxy`,l=e.name===`terrain.overburden`,u=e.name===`terrainTile`,f=new t,p=r?.getGeometryIdAt(i)??-1;r?r.getBoundingSphereAt(p,f):o&&e.frustumCulled?(o.boundingSphere||o.computeBoundingSphere(),f.copy(o.boundingSphere)):(a.boundingSphere||a.computeBoundingSphere(),f.copy(a.boundingSphere));let m=[],h=n===0||n===1,_=(t,r,i)=>{let a=n===4,o=this.materials.get(a&&g(e)||t,e,h),s=a&&e.customDepthMaterial,c=s&&d(s)?.fade?.mode,l=s&&c?this.materials.get(s,e,!1):o,u=pe(e,t),f=u===L.Terrain?L.GroundShadow:t.alphaTest>0||c===`dither`?L.CutoutShadow:L.Shadow;m.push({surface:o,caster:l,pipe:u,shadow:f,start:r,count:i})};if(Array.isArray(e.material))for(let t of a.groups){let n=e.material[t.materialIndex??0];n&&_(n,t.start,t.count)}else if(r){let t=r.getGeometryRangeAt(p);_(e.material,t.start,t.count)}else _(e.material,0,1/0);if(!m.length)return;let v=f.clone().applyMatrix4(e.matrixWorld),y=e.name||m[0].surface.material.name||e.type,b={mesh:e,part:n,local:f,world:v,draws:m,instanced:o,batched:r,batchIndex:i,key:y,proxy:c,lid:l,tile:u,current:new s,previous:new s,last:-2,mask:0,start:0,count:0,depth:0};(n===4||n===2)&&this.stream.register(a,v,y),u?this.tiles.push(b):this.items.push(b)}push(e,t,n,r){let i=this.objects,a=this.cursor++*K;e.toArray(i,a),t.toArray(i,a+16),n.toArray(i,a+32),i[a+35]=r}prepareItem(e){let{mesh:t,batched:n,batchIndex:r,instanced:i,world:a,current:o,previous:s}=e,{frame:c,ctx:l}=this;if(e.mask=0,!me(t)||!t.layers.test(l.camera.layers)||i?.count===0)return;if(n){if(!n.getVisibleAt(r))return;n.getMatrixAt(r,o),o.premultiply(t.matrixWorld)}else o.copy(t.matrixWorld);if(e.tile){let e=t;a.copy(e.boundingSphere).applyMatrix4(o)}else a.copy(e.local).applyMatrix4(o);let u=!t.frustumCulled&&!n;if(!e.proxy&&(u||c.frustum.intersectsSphere(a))&&(e.mask|=q),c.shadow&&t.castShadow&&((u||c.cascades[0].frustum.intersectsSphere(a))&&(e.mask|=J),c.cascades[1].dirty&&(u||c.cascades[1].frustum.intersectsSphere(a))&&(e.mask|=Y)),e.part!==0&&e.part!==5&&e.draws[0].pipe!==L.Line&&!e.draws[0].surface.material.transparent&&a.distanceToPoint(c.probeOrigin)<150)for(let t=0;t<this.faces.length;t++)c.probeFaces&1<<t&&(e.lid||c.probeFrusta[t].intersectsSphere(a))&&(e.mask|=X<<t);if(!e.mask)return;e.geo=this.stream.get(t.geometry,e.key,e.part!==4&&e.part!==2),e.start=this.cursor;let d=this.tint.setRGB(1,1,1);if(i){let e=t.geometry.attributes.aSpin??t.geometry.attributes.aRand;for(let t=0;t<i.count;++t)i.getMatrixAt(t,this.model),this.model.premultiply(o),i.instanceColor&&i.getColorAt(t,d),this.push(this.model,this.model,d,e?e.getX(t):1)}else{n&&n.getColorAt(r,d);let t=e.last===c.serial-1&&c.history&&!e.tile;this.push(o,t?s:o,d,1),s.copy(o)}if(e.last=c.serial,e.count=this.cursor-e.start,e.mask&q){e.depth=this.delta.subVectors(a.center,l.camera.position).dot(this.cameraForward);for(let t of e.draws)if(t.surface.material.transparent){this.transparent.push(e);break}}}prepare(){let{ctx:e}=this;e.scene.updateMatrixWorld(),this.collectTerrain(),e.camera.getWorldDirection(this.cameraForward),this.transparent.length=0,this.cursor=0;for(let e of this.items)this.prepareItem(e);for(let e of this.tiles)this.prepareItem(e);if(this.transparent.sort(he),this.cursor*K>this.objects.length)throw Error(`Instance stream overflow`);this.display.device.queue.writeBuffer(this.instances,0,this.objects,0,this.cursor*K),this.materials.update(),this.effects.update(),this.cache.flush()}drawList(e,t,n,r){let i=this.display.info.render,a=n>=X,o=n!==q&&!a,s=-1,c=-1,l;for(let u of t){if(!(u.mask&n))continue;let t=u.geo,d=u.mesh.geometry.drawRange;for(let n of u.draws){let f=n.surface.material;if(!f.visible||!o&&(f.transparent!==r||f.opacity<=0))continue;let p=Math.max(n.start,d.start),m=Math.min(t.count,n.start+n.count,u.proxy?1/0:d.start+d.count)-p;if(m<1)continue;let h=o?n.shadow:n.pipe;a&&(h=h===L.Terrain?L.ProbeTerrain:u.part===2?L.ProbeRoad:L.Probe),h===L.Opaque&&u.current.determinant()<0&&(h=L.Mirrored),h!==s&&e.setPipeline(this.pipes.render[s=h]);let g=o?n.caster:n.surface;c!==g.id&&(e.setBindGroup(1,g.group),c=g.id),t!==l&&(t.bind(e),l=t),u.lid&&e.setBindGroup(2,this.lid),e.drawIndexed(m,u.count,p,0,u.start),u.lid&&e.setBindGroup(2,this.heights),i.calls++,h===L.Line?i.lines+=m*u.count/2:i.triangles+=m*u.count/3}}}drawTiles(e,t){let n=this.display.info.render,r,i=0,a=0;for(let o=0;o<=this.tiles.length;o++){let s=this.tiles[o];if(!(s&&!(s.mask&t))){if(a&&(!s||s.start!==i+a||s.geo!==r)&&(e.drawIndexed(r.count,a,0,0,i),n.calls++,n.triangles+=r.count*a/3,a=0),!s)break;(!r||s.geo!==r)&&(r=s.geo,e.setPipeline(this.pipes.render[t===q?L.Terrain:t>=X?L.ProbeTerrain:L.GroundShadow]),e.setBindGroup(1,s.draws[0].surface.group),r.bind(e)),a||(i=s.start),a++}}}shadows(e,t){if(this.frame.shadow)for(let n=0;n<2;n++){if(!this.frame.cascades[n].dirty)continue;let r=e.beginRenderPass({label:n?`Far sun`:`Near sun`,colorAttachments:[],timestampWrites:t(n),depthStencilAttachment:{view:this.layers[n],depthLoadOp:`clear`,depthClearValue:1,depthStoreOp:`store`}}),i=n?Y:J;r.setBindGroup(0,this.views[n+1]),r.setBindGroup(2,this.heights),this.drawList(r,this.items,i,!1),this.drawTiles(r,i),this.scenery.draw(r,n+1),r.end()}}reflect(e,t){for(let n=0;n<this.faces.length;n++){if(!(this.frame.probeFaces&1<<n))continue;let r=e.beginRenderPass({label:n===6?`Rear view`:`Local reflection`,timestampWrites:t,colorAttachments:[{view:this.faces[n],loadOp:`clear`,storeOp:`store`,clearValue:[0,0,0,0]}],depthStencilAttachment:{view:this.probeZ,depthLoadOp:`clear`,depthClearValue:0,depthStoreOp:`discard`}});t=void 0,r.setBindGroup(0,this.views[n+3]),r.setBindGroup(2,this.heights),this.drawList(r,this.items,X<<n,!1),this.drawTiles(r,X<<n),n!==3&&this.scenery.draw(r,3),r.end()}}draw(e){e.setBindGroup(0,this.views[0]),e.setBindGroup(2,this.heights),e.setBindGroup(3,this.lighting),this.drawList(e,this.items,q,!1),this.scenery.draw(e,0),this.drawTiles(e,q),e.setPipeline(this.pipes.render[L.Sky]),e.draw(3),this.display.info.render.calls++,this.display.info.render.triangles++,this.drawList(e,this.transparent,q,!0),this.effects.draw(e)}dispose(){this.stream.dispose(),this.materials.dispose(),this.frame.dispose(),this.scenery.dispose(),this.effects.dispose(),this.probe.destroy(),this.probeDepth.destroy(),this.instances.destroy(),this.maps.destroy(),this.cache.dispose()}},ve=`@group(0) @binding(1) var source: texture_2d<f32>;
@group(0) @binding(2) var linear: sampler;
@group(0) @binding(3) var vectors: texture_2d<f32>;
@group(0) @binding(4) var depthTex: texture_depth_2d;
@group(0) @binding(5) var history: texture_2d<f32>;
@group(0) @binding(6) var halo: texture_2d<f32>;
@group(0) @binding(7) var surface: texture_2d<f32>;
@group(0) @binding(8) var screen: texture_2d<f32>;

fn inside(uv: vec2f) -> vec2f {
  return clamp(uv*frame.size.xy,vec2f(.5),frame.size.xy-.5)/frame.size.zw;
}
fn sceneSample(uv: vec2f) -> vec3f {
  return textureSampleLevel(source,linear,inside(uv),0.).rgb;
}
fn radiance(color: vec3f) -> vec3f {
  let hdr = color * frame.sky.w;
  return hdr / (1. + luma(hdr));
}
fn unpack(c: vec3f) -> vec3f { return c / max(.012,1.-luma(c)); }
fn toYCoCg(c: vec3f) -> vec3f {
  return vec3f(.25*(c.r+c.b)+.5*c.g,.5*(c.r-c.b),.5*c.g-.25*(c.r+c.b));
}
fn toRGB(y: vec3f) -> vec3f { return vec3f(y.x+y.y-y.z, y.x+y.z, y.x-y.y-y.z); }
fn linearDepth(z: f32) -> f32 {
  let n = frame.options.w;
  let f = frame.camZ.w;
  return n*f/(n+z*(f-n));
}
fn pointColor(pixel: vec2i, correction: vec4f) -> vec3f {
  let p = clamp(pixel,vec2i(0),vec2i(frame.size.xy)-1);
  return toYCoCg(radiance(textureLoad(source,p,0).rgb*correction.a + correction.rgb));
}
fn clipHistory(value: vec3f, lo: vec3f, hi: vec3f) -> vec3f {
  let center = (lo+hi)*.5;
  let radius = (hi-lo)*.5 + .0007;
  let relative = abs((value-center)/radius);
  return center + (value-center) / max(1.,max(relative.x,max(relative.y,relative.z)));
}

@fragment fn resolveFS(in: Quad) -> @location(0) vec4f {
  let uv = in.uv;
  let coord = (uv+frame.jitter.xy)*frame.size.xy;
  let pixel = clamp(vec2i(coord),vec2i(0),vec2i(frame.size.xy)-1);
  let pixelZ = textureLoad(depthTex,pixel,0);
  // Project silhouette history with the foreground velocity. Using the
  // asphalt's much larger velocity here tears thin wing supports and rims.
  var nearest = pixel;
  var closest = pixelZ;
  let quadrant = vec2i(sign(fract(coord)-.5));
  let taps = array<vec2i,3>(vec2i(quadrant.x,0),vec2i(0,quadrant.y),quadrant);
  for (var i = 0; i < 3; i++) {
    let q = clamp(pixel + taps[i],vec2i(0),vec2i(frame.size.xy)-1);
    let z = textureLoad(depthTex,q,0);
    if (z > closest * 1.035) { closest = z; nearest = q; }
  }
  let velocity = textureLoad(vectors,nearest,0);
  let oldUV = uv+velocity.xy;
  let z = linearDepth(pixelZ);
  let old = textureSampleLevel(history,linear,oldUV,0.);
  let prevDepth = textureLoad(history,clamp(vec2i(oldUV*frame.size.zw),vec2i(0),vec2i(frame.size.zw)-1),0).a;
  let error = abs(prevDepth-velocity.z)/max(.3,velocity.z);
  let valid = all(oldUV>vec2f(0.)) && all(oldUV<vec2f(1.)) && frame.jitter.z > .5;
  // Jittered reconstruction and neighborhood clipping in luminance/chroma
  // space. Preserve high-frequency road paint without dragging a car's red
  // silhouette or an emissive pixel into newly uncovered track.
  let correction = textureSampleLevel(screen,linear,uv,0.);
  let center = pointColor(pixel,correction);
  let a = pointColor(pixel+vec2i(-1,0),correction);
  let b = pointColor(pixel+vec2i(1,0),correction);
  let c = pointColor(pixel+vec2i(0,-1),correction);
  let d = pointColor(pixel+vec2i(0,1),correction);
  let lo = min(center,min(min(a,b),min(c,d)));
  let hi = max(center,max(max(a,b),max(c,d)));
  let mean = (a+b+c+d)*.25;
  let current = toYCoCg(radiance(sceneSample(uv+frame.jitter.xy)*correction.a+correction.rgb));
  let range = hi-lo;
  let edge = smoothstep(.055,.29,range.x);
  let sharpen = clamp(current + (.134-.117*edge)*(center-mean),lo,hi);
  let speed = length(velocity.xy*frame.size.zw);
  let moving = smoothstep(.08,1.43,speed);
  let slack = (.11-.065*moving)*range + abs(center)*.13*sat(8.*(1.-correction.a)) + .002;
  let previous = clipHistory(toYCoCg(old.rgb),lo-slack,hi+slack);
  let fraction = coord-vec2f(pixel)-.5;
  let quality = 1.-1.56*dot(fraction,fraction);
  // A stationary silhouette alternates foreground and background depths
  // as the sample lattice moves. Those are valid coverage samples. Only
  // reject them aggressively if actual motion uncovers a new surface.
  let coverage = velocity.w < 0.;
  // The dithering of adjacent tree levels alternates between two valid
  // silhouettes. Accumulate their coverage during motion as well as at rest.
  let reject = smoothstep(.027,.12,error)*select(mix(.025,1.-.29*edge,moving),.115,coverage);
  let trust = select(mix(.939,.65,sat(speed*.05)),.904,coverage);
  let blend = trust * (1.-(.10+.66*moving)*max(0.,velocity.w)) * (1.-reject);
  let w = select(0.,min(.968,blend+(1.-quality)*.059),valid);
  return vec4f(max(vec3f(0.),toRGB(mix(sharpen, previous, w))),z);
}

@fragment fn bloomFS(in: Quad) -> @location(0) vec4f {
  let px = 1.22/frame.size.xy;
  let uv = in.uv;
  let a = sceneSample(uv+px);
  let b = sceneSample(uv-px);
  let c = sceneSample(uv+px*vec2f(1,-1));
  let d = sceneSample(uv+px*vec2f(-1,1));
  let light = (a+b+c+d)*.25*frame.sky.w;
  let brightness = max(max(light.r,light.g),light.b);
  return vec4f(min(vec3f(12.),light*smoothstep(.72,2.4,brightness)),1.);
}
fn blurred(uv: vec2f, px: vec2f) -> vec3f {
  let k = px * vec2f(-1,1);
  return .25*(textureSampleLevel(source,linear,uv+px,0.).rgb + textureSampleLevel(source,linear,uv-px,0.).rgb +
    textureSampleLevel(source,linear,uv+k,0.).rgb + textureSampleLevel(source,linear,uv-k,0.).rgb);
}
@fragment fn blurFS(in: Quad) -> @location(0) vec4f {
  let px = 1./vec2f(textureDimensions(source));
  let near = blurred(in.uv,px*.89);
  let mid = blurred(in.uv,px*vec2f(2.42,.73));
  let far = blurred(in.uv,px*vec2f(.73,2.42));
  return vec4f(near*.42 + (mid+far)*.29,1.);
}

fn film(c: vec3f) -> vec3f {
  // Gentle toe and neutral shoulder. A soft highlight desaturation prevents
  // the primary channels from clipping individually on sunlit clear coat.
  let x = max(vec3f(0.), c * .93 - .0003);
  let toned = (x*(1.94*x+.192))/(x*(1.88*x+.81)+.214);
  let white = smoothstep(1.45,8.,luma(x));
  let graded = mix(toned,vec3f(luma(toned)),white*.49-.017);
  return pow(saturate(graded),vec3f(1./2.2));
}
@fragment fn presentFS(in: Quad) -> @location(0) vec4f {
  let uv = in.uv;
  let pix = vec2i(in.pos.xy);
  let color = textureLoad(source,pix,0);
  let velocity = textureLoad(vectors,vec2i(uv*frame.size.xy),0).xy;
  let pixels = length(velocity * frame.size.zw);
  let shutter = min(.37, .0037 / max(.008,frame.jitter.w)) * frame.wind.w * frame.jitter.z;
  let trail = min(clamp(frame.size.w*.0061,3.,8.),pixels*shutter);
  var resolved = color.rgb;
  // A shallow lens for stationary orbit shots only. While steering, every
  // metre of the racing line and the mirrors must stay in focus.
  let subject = max(.5,-dot(frame.car.xyz-frame.eye.xyz,frame.camZ.xyz));
  let blur = sat((color.a-subject-2.)/max(2.,subject*2.7));
  if (frame.effects.z > 0. && frame.right.w == 5. && frame.wind.z < 1. && blur > .01) {
    let c = vec2f(blur*1.25*frame.size.w/1080.)/frame.size.zw;
    resolved = .27*resolved+.41*blurred(uv,c)+.32*blurred(uv,c*1.65);
  } else if (trail > .75) {
    // Limit sampling at depth discontinuities so the rear wing stays sharp
    // against moving tarmac. Motion is normalized to a physical shutter time.
    let step = velocity * (trail / max(1.,pixels))*.25;
    var weight = 1.;
    for(var i = -2; i <= 2; i++) {
      if (i == 0) { continue; }
      let tap = textureSampleLevel(source,linear,uv+f32(i)*step,0.);
      let w = 1. - smoothstep(.032,.15,abs(tap.a-color.a)/max(.5,color.a));
      resolved += tap.rgb*w;
      weight += w;
    }
    resolved /= weight;
  } else {
    let c = blurred(uv,vec2f(.66)/frame.size.zw);
    // Restore road texture without cutting a dark halo around the car.
    let contrast = length(color.rgb-c);
    let sharp = (color.rgb-c) * mix(.355,.059,smoothstep(.02,.155,contrast));
    resolved = max(vec3f(0.),color.rgb+clamp(sharp,vec3f(-.023),vec3f(.026)));
  }
  let glow = textureSampleLevel(halo,linear,uv,0.).rgb*frame.effects.w;
  let r = uv*2.-1.;
  let exposure = 1. - .056*dot(r,r);
  let result = film((unpack(resolved)+glow*.056)*exposure);
  let dither = (fract(52.982 * fract(dot(in.pos.xy,vec2f(.06711056,.00583715))))-.5)/255.;
  return vec4f(result+dither,1.);
}
// Inverse perspective in eye-relative world space. A track can be kilometres
// from the origin. Taking differences here preserves sub-centimetre detail.
fn eyeVector(pixel: vec2i, z: f32) -> vec3f {
  let uv = (vec2f(pixel)+.5)/frame.size.xy - frame.jitter.xy;
  let ndc = uv * vec2f(2,-2) + vec2f(-1,1);
  return (frame.camX.xyz * (ndc.x*frame.camX.w) +
    frame.camY.xyz * (ndc.y*frame.camY.w) - frame.camZ.xyz) * z;
}
fn projectEye(p: vec3f) -> vec3f {
  let z = -dot(p,frame.camZ.xyz);
  let xy = vec2f(dot(p,frame.camX.xyz)/frame.camX.w,-dot(p,frame.camY.xyz)/frame.camY.w);
  return vec3f(xy*(.5/max(.001,z))+.5+frame.jitter.xy,z);
}
fn rayDepth(p: vec3f) -> f32 {
  let q = clamp(vec2i(p.xy*frame.size.xy),vec2i(0),vec2i(frame.size.xy)-1);
  return linearDepth(textureLoad(depthTex,q,0));
}

// Only water and the wet parts of the circuit trace rays. Missing samples
// fall back to the rolling radiance probe and sky in the forward pass.
fn traceWet(p: vec3f, n: vec3f, jitter: f32) -> vec4f {
  let r = reflect(normalize(p),n);
  let start = p + n*.025;
  var stepSize = .126 + .065*jitter;
  var previous = 0.;
  var distance = stepSize;
  for (var i = 0; i < 18; i++) {
    let samplePos = projectEye(start+r*distance);
    if (samplePos.z <= 0. || any(samplePos.xy <= vec2f(0.)) || any(samplePos.xy >= vec2f(1.))) { break; }
    let sceneZ = rayDepth(samplePos);
    let separation = samplePos.z - sceneZ;
    if (separation >= 0. && separation < .37+stepSize*1.7) {
      var low = previous;
      var high = distance;
      for (var k = 0; k < 4; k++) {
        let middle = .5*(low+high);
        let q = projectEye(start+r*middle);
        if (q.z > rayDepth(q)) { high = middle; } else { low = middle; }
      }
      let hit = projectEye(start+r*high);
      let diff = abs(hit.z-rayDepth(hit));
      let uv = hit.xy;
      let edge = min(uv,vec2f(1.)-uv);
      let confidence = smoothstep(.01,.095,min(edge.x,edge.y)) * (1.-smoothstep(.14,.46+stepSize*.12,diff));
      if (confidence > .025 && high > .13) {
        let hdr = sceneSample(uv);
        return vec4f(min(vec3f(4.),hdr),confidence*(1.-smoothstep(45.,115.,high)));
      }
    }
    previous = distance;
    stepSize *= 1.34;
    distance += stepSize;
  }
  return vec4f(0.);
}

@fragment fn screenFS(in: Quad) -> @location(0) vec4f {
  let pixel = min(vec2i(in.uv*frame.size.xy),vec2i(frame.size.xy)-1);
  let z = linearDepth(textureLoad(depthTex,pixel,0));
  let plain = vec4f(0.,0.,0.,1.);
  if (z > 185.) { return plain; }
  let g = textureLoad(surface,pixel,0);
  if (z > 67. && g.a < .032) { return plain; }
  let n = normalize(g.rgb*2.-1.);
  let pos = eyeVector(pixel,z);
  let seed = fract(52.982 * fract(dot(in.pos.xy,vec2f(.06711056,.00583715))) + .618034*frame.options.y);
  var occlusion = 1.;
  if (frame.effects.y > 0. && z < 67.) {
    // Spiral taps cover a fixed world-space radius, irrespective of the
    // governor's shading resolution. Accumulate over the temporal sequence.
    let radius = clamp(.18*z,.24,1.03);
    let span = min(94.,radius*frame.size.y*.5/(z*frame.camY.w));
    let angle = seed*6.283185;
    var dir = vec2f(cos(angle),sin(angle));
    var sum = 0.;
    let samples = select(10,6,frame.size.x < .81*frame.size.z);
    for (var k = 0; k < samples; k++) {
      let f = (f32(k)+.5)/f32(samples);
      let offset = vec2i(round(dir*(1.55+span*f*f)));
      let coord = clamp(pixel+offset,vec2i(0),vec2i(frame.size.xy)-1);
      let tapZ = linearDepth(textureLoad(depthTex,coord,0));
      let d = eyeVector(coord,tapZ)-pos;
      let d2 = dot(d,d);
      let bias = .0045 + z*.0006;
      let horizon = sat((dot(n,d)-bias)*inverseSqrt(d2+.00001)-.066);
      sum += horizon*sq(sat(1.-d2/(radius*radius)));
      dir = mat2x2f(-.73737,.67549,-.67549,-.73737)*dir;
    }
    occlusion = max(.27, 1.-sum*(2.63/f32(samples))*(1.-smoothstep(31.,67.,z)));
  }
  if (g.a > .032) {
    let traced = traceWet(pos,n,seed);
    let weight = traced.a * g.a * (1.-smoothstep(93.,185.,z));
    return vec4f(traced.rgb * weight,occlusion*(1.-weight));
  }
  return vec4f(0.,0.,0.,occlusion);
}
`;function Z(e,t,...n){let r=[];return n.forEach((e,t)=>{e&&r.push({binding:t,resource:e})}),e.createBindGroup({layout:t.getBindGroupLayout(0),entries:r})}var ye=class{display;ready;pipelines=[];device;linear;resources=[];w=0;h=0;color;vectors;depth;surface;screen;bloom;blurred;history=[];groups=[];index=0;constructor(e){this.display=e,this.device=e.device,this.linear=this.device.createSampler({minFilter:`linear`,magFilter:`linear`}),this.ready=this.compile()}async compile(){let e=await R(this.device,`Temporal reconstruction`,S+M+ve),t=[`bloomFS`,`blurFS`,`resolveFS`,`presentFS`,`screenFS`];this.pipelines=await Promise.all(t.map((t,n)=>this.device.createRenderPipelineAsync({label:t,layout:`auto`,vertex:{module:e,entryPoint:`quad`},fragment:{module:e,entryPoint:t,targets:[{format:n===3?this.display.format:F}]}}))),this.display.info.programs.push(...this.pipelines)}target(e,t,n,r=F){let i=this.device.createTexture({label:e,size:[t,n],format:r,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});return this.resources.push(i),i.createView()}setSize(e,t,n){if(this.w===e&&this.h===t)return;this.dispose(),this.w=e,this.h=t,this.index=0,n.reset=!0;let r=this.device,i=this.pipelines,a=this.linear,o=n.binding();this.color=this.target(`Scene HDR`,e,t),this.vectors=this.target(`Previous position and depth`,e,t),this.surface=this.target(`Normal and film`,e,t,`rgba8unorm`),this.screen=this.target(`Local occlusion and reflections`,Math.ceil(e/2),Math.ceil(t/2)),this.depth=this.target(`Reversed depth`,e,t,I),this.bloom=this.target(`Bright pass`,Math.ceil(e/4),Math.ceil(t/4)),this.blurred=this.target(`Bloom`,Math.ceil(e/8),Math.ceil(t/8)),this.history=[this.target(`History A`,e,t),this.target(`History B`,e,t)],this.groups[0]=Z(r,i[0],o,this.color,a),this.groups[6]=Z(r,i[4],o,this.color,a,null,this.depth,null,null,this.surface),this.groups[1]=Z(r,i[1],null,this.bloom,a);for(let e=0;e<2;e++)this.groups[2+e]=Z(r,i[2],o,this.color,a,this.vectors,this.depth,this.history[1-e],null,null,this.screen),this.groups[4+e]=Z(r,i[3],o,this.history[e],a,this.vectors,null,null,this.blurred)}scene(e,t,n,r){let i=e.beginRenderPass({label:`World`,timestampWrites:r,colorAttachments:[{view:this.color,loadOp:`clear`,storeOp:`store`},{view:this.vectors,loadOp:`clear`,storeOp:`store`},{view:this.surface,loadOp:`clear`,storeOp:`store`}],depthStencilAttachment:{view:this.depth,depthClearValue:0,depthLoadOp:`clear`,depthStoreOp:`store`}});return i.setViewport(0,0,t,n,0,1),i.setScissorRect(0,0,t,n),i}pass(e,t,n,r,i){let a=this.pipelines[t],o=e.beginRenderPass({label:a.label,timestampWrites:i,colorAttachments:[{view:n,loadOp:`clear`,storeOp:`store`}]});o.setPipeline(a),o.setBindGroup(0,this.groups[r]),o.draw(3),o.end()}finish(e,t){let n=this.index;this.pass(e,0,this.bloom,0,t(4)),this.pass(e,1,this.blurred,1,t(5)),this.pass(e,4,this.screen,6,t(9)),this.pass(e,2,this.history[n],2+n,t(6)),this.pass(e,3,this.display.context.getCurrentTexture().createView(),4+n,t(7)),this.display.info.render.calls+=5,this.display.info.render.triangles+=5,this.index=1-n}dispose(){for(let e of this.resources)e.destroy();this.resources.length=0,this.groups.length=this.history.length=0}},Q=[`culling`,`nearSun`,`farSun`,`scene`,`highlights`,`bloom`,`temporal`,`present`,`reflection`,`screen`],$=1e3/60,be=class{timestamps;resolved;readback;writes=[];used=0;active=!1;pending=!1;passes=new Float32Array(Q.length);gpu=0;cpu=0;elapsed=0;slow=0;frames=0;steady=0;adaptive=!0;cooldown=0;consecutiveGPU=0;recentLate=0;bursts=0;samples=0;histogram=new Uint32Array(10001);invalid=0;recorded=0;sinceReset=0;overBudget=0;peakGPU=0;generation=0;scale=1;constructor(e){if(!e.features.has(`timestamp-query`))return;let t=Q.length*2;this.timestamps=e.createQuerySet({type:`timestamp`,count:t}),this.resolved=e.createBuffer({label:`GPU durations`,size:t*8,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),this.readback=e.createBuffer({label:`Frame timing`,size:t*8,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),this.writes=Q.map((e,t)=>({querySet:this.timestamps,beginningOfPassWriteIndex:t*2,endOfPassWriteIndex:t*2+1}))}resized(e,t){this.adaptive&&(this.scale=Math.min(1,Math.sqrt(21e5/(e*t)))),this.cooldown=this.steady=this.slow=this.elapsed=this.frames=0,this.consecutiveGPU=this.recentLate=0}resetMeasurements(){this.histogram.fill(0),this.bursts=0,this.invalid=this.recorded=this.sinceReset=this.overBudget=this.peakGPU=0,this.generation++}percentile(e){let t=Math.ceil(this.recorded*e);for(let e=0;e<this.histogram.length;e++)if(t-=this.histogram[e],t<=0)return e*.1;return 0}setAdaptive(e){this.adaptive=e,e||(this.scale=1),this.elapsed=this.slow=this.frames=this.steady=this.cooldown=0,this.consecutiveGPU=this.recentLate=0}begin(e){this.active=!!this.timestamps&&!this.pending&&e%5==1,this.used=0}stamp=e=>{if(this.active)return this.used|=1<<e,this.writes[e]};shadowStamp=e=>this.stamp(e+1);resolve(e){this.active&&(e.resolveQuerySet(this.timestamps,0,Q.length*2,this.resolved,0),e.copyBufferToBuffer(this.resolved,0,this.readback,0,Q.length*16))}submitted(e){if(this.cpu=this.cpu?this.cpu*.94+e*.06:e,!this.active)return;let t=this.used,n=this.readback,r=this.generation;this.pending=!0,n.mapAsync(GPUMapMode.READ).then(()=>{let e=new BigUint64Array(n.getMappedRange()),i,a=0n,o=!0;for(let n=0;n<Q.length;n++){let r=e[n*2],s=e[n*2+1],c=(t&1<<n)!=0,l=c?Number(s-r)*1e-6:0;c&&s<r&&(o=!1),c&&(i===void 0||r<i)&&(i=r),c&&s>a&&(a=s),l>=0&&(this.passes[n]=this.passes[n]*.87+Math.min(l,100)*.13)}let s=i===void 0?0:Number(a-i)*1e-6;if(o&&s>0){let e=Math.min(42,s);this.gpu=this.samples?.83*this.gpu+.17*e:e,this.samples++,this.consecutiveGPU=s>15.65&&this.cooldown<=0?this.consecutiveGPU+1:0,r===this.generation&&(this.histogram[Math.min(this.histogram.length-1,Math.round(s*10))]++,this.recorded++,this.sinceReset+=s,s>$&&this.overBudget++,this.peakGPU=Math.max(this.peakGPU,s))}else r===this.generation&&this.invalid++;n.unmap()}).catch(()=>{r===this.generation&&this.invalid++}).finally(()=>{this.pending=!1})}update(e){if(!this.adaptive||e<=0||e>.095)return;if(this.cooldown>0){this.cooldown-=e;return}let t=e*1e3>$*1.15;if(this.recentLate=(this.recentLate<<1|t)&63,this.consecutiveGPU>=2||this.recentLate&this.recentLate-1){this.scale=Math.max(.65,this.scale*Math.max(.82,Math.sqrt(12.46/Math.max(15.65,this.gpu)))),this.consecutiveGPU=this.recentLate=0,this.steady=this.elapsed=this.frames=this.slow=0,this.cooldown=.235,this.bursts++;return}if(this.elapsed+=e,this.frames++,t&&this.slow++,this.elapsed<.55||this.frames<10)return;let n=this.elapsed*1e3/this.frames,r=this.slow/this.frames;if(this.elapsed=this.slow=this.frames=0,this.gpu>14.1||n>17.65||r>.12){let e=Math.max(this.gpu/13.3,n/$,1.08);this.scale=Math.max(.65,this.scale*Math.max(.85,1/Math.sqrt(e))),this.cooldown=.3,this.consecutiveGPU=this.recentLate=0,this.steady=0}else n<17.1&&r<.04&&this.gpu<11.6?++this.steady>=3&&this.scale<1&&(this.scale=Math.min(1,this.scale+.04),this.steady=0,this.cooldown=.5):this.steady=0}metrics(){return{adaptive:this.adaptive,scale:+this.scale.toFixed(3),bursts:this.bursts,cpuMs:+this.cpu.toFixed(2),gpuMs:this.samples?+this.gpu.toFixed(2):null,invalidGpuSamples:this.invalid,gpuSamples:this.recorded?{count:this.recorded,meanMs:+(this.sinceReset/this.recorded).toFixed(2),p95Ms:+this.percentile(.95).toFixed(1),p99Ms:+this.percentile(.99).toFixed(1),maxMs:+this.peakGPU.toFixed(2),overBudget:this.overBudget}:null,passes:this.samples?Object.fromEntries(Q.map((e,t)=>[e,+this.passes[t].toFixed(2)])):null}}dispose(){this.timestamps?.destroy(),this.resolved?.destroy(),this.readback?.destroy()}},xe=`// VehicleFX owns particle births, tyre prints and weather intensity. Read
// its interleaved streams directly, including the original ages and seeds.
struct Effect {
  flags: vec4f,     // family, clock, opacity, streak mode
  wind: vec4f,
  curve: vec4f,
  near: vec4f,
  light: vec4f,
  color: vec4f,
  color2: vec4f,
  tint: vec4f,
  box: vec4f,
  box2: vec4f,
  velocity: vec4f,
  relative: vec4f,
  size: vec4f,
  sun: vec4f,
  sky: vec4f,
  ground: vec4f,
}
@group(1) @binding(0) var<uniform> fx: Effect;
@group(1) @binding(1) var<storage, read> data: array<f32>;
@group(1) @binding(2) var mask: texture_2d<f32>;
@group(1) @binding(3) var filtered: sampler;
struct Particle {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,
  @location(1) col: vec4f,
  @location(2) p: vec3f,
  @location(3) info: vec4f,
}
fn fetch3(i: u32) -> vec3f { return vec3f(data[i],data[i+1],data[i+2]); }
fn fetch4(i: u32) -> vec4f { return vec4f(fetch3(i),data[i+3]); }

fn track(t: f32, origin: vec3f, v: vec3f, life: vec4f, misc: vec4f) -> vec3f {
  let k = max(.001, life.w);
  var p = origin + fx.wind.xyz*t + (v-fx.wind.xyz)*((1.-exp(-k*t))/k);
  p.y += misc.y*t*t;
  if (fx.flags.w < .5) {
    p += misc.z*t * vec3f(sin(t*1.93+life.z*17.),.55*sin(t*1.31+life.z*23.),cos(t*1.63+life.z*11.));
  } else {
    let disc = v.y*v.y-4.*misc.y*(origin.y-misc.x);
    if (misc.y < -.0001 && disc > 0.) {
      let first = (-v.y-sqrt(disc))/(2.*misc.y);
      if (first > 0. && t > first) {
        let age = t-first;
        let y = max(misc.x+.008,misc.x-(v.y+2.*misc.y*first)*.34*age+misc.y*age*age);
        let xz = origin.xz + v.xz*(first+.42*age);
        p = vec3f(xz.x,y,xz.y);
      }
    }
  }
  return p;
}
fn streak(p: vec3f, delta: vec3f, uv: vec2f, size: vec2f) -> vec3f {
  let dir = normalize(delta+vec3f(.000001,0.,0.));
  let side = normalize(cross(dir,frame.eye.xyz-p)+vec3f(0.,0.,.000001));
  return p + dir * (uv.x*size.x) + side * (uv.y*size.y);
}
fn sprite(i: u32, uv: vec2f) -> Particle {
  let base = i*24u;
  let life = fetch4(base+6u);
  let t = fx.flags.y-life.x;
  let age = t*life.y;
  var out: Particle;
  if (age < 0. || age >= 1. || life.y <= 0.) {
    out.clip = vec4f(2,2,2,1);
    return out;
  }
  let origin = fetch3(base);
  let vel = fetch3(base+3u);
  let size = fetch4(base+10u);
  let color = fetch4(base+14u);
  let misc = fetch4(base+18u);
  let extra = vec2f(data[base+22u],data[base+23u]);
  let p = track(t,origin,vel,life,misc);
  let sz = mix(size.x,size.y,1.-exp(-fx.curve.z*age))*fx.curve.w;
  let fade = smoothstep(0.,fx.curve.x,age)*pow(1.-age,fx.curve.y);
  var wp = p;
  if (fx.flags.w > .5) {
    let delta = track(t+.016,origin,vel,life,misc)-p;
    wp = streak(p,delta,uv-vec2f(1,.5),vec2f(sz*(1.+extra.y*length(delta)*62.5),sz));
  } else {
    let angle = size.z+size.w*t;
    var q = mat2x2f(cos(angle),sin(angle),-sin(angle),cos(angle))*(uv-.5);
    let delta = track(t+.05,origin,vel,life,misc)-p;
    let sv = vec2f(dot(delta,frame.camX.xyz),dot(delta,frame.camY.xyz));
    if (length(sv) > .0001) {
      let axis = normalize(sv);
      let side = vec2f(-axis.y,axis.x);
      let stretch = min(3.4,1.+extra.y*length(sv));
      q = axis*dot(axis,q)*stretch + side*dot(side,q)*inverseSqrt(stretch);
    }
    wp = p + (frame.camX.xyz*q.x+frame.camY.xyz*q.y)*sz;
  }
  let rd = wp-frame.eye.xyz;
  let distance = length(rd);
  var alpha = color.w*fade*fx.flags.z * smoothstep(fx.near.x,fx.near.y,distance)*(1.-smoothstep(fx.near.z,fx.near.w,distance));
  if (rd.y < -.0001 && frame.eye.y > misc.x && fx.flags.w < .5) {
    alpha *= smoothstep(0.,max(.02,misc.w), ((misc.x-frame.eye.y)/rd.y-1.)*distance);
  }
  return Particle(project(wp),uv,vec4f(color.rgb,alpha),wp,vec4f(extra.x,life.z,age,0.));
}
fn volume(i: u32, uv: vec2f) -> Particle {
  let cell = fetch4(i*4u);
  let layer = select(0.,1.,fract(cell.x*17.13+cell.z*31.7)<.32);
  let extent = mix(fx.box.xyz,fx.box2.xyz,layer);
  let field = cell.xyz*extent + fx.velocity.xyz*fx.flags.y - frame.eye.xyz;
  let delta = (fract(field/extent + .5)-.5)*extent;
  let n = abs(delta)/extent;
  let dist = max(length(delta),.05);
  var alpha = fx.flags.z*(1.-smoothstep(.20,.485,max(n.x,max(n.y,n.z)))) * smoothstep(fx.near.x,fx.near.y,dist);
  var p = frame.eye.xyz + delta;
  var tint = fx.color.rgb;
  let q = uv-.5;
  if (fx.flags.w > .5) {
    let len = (fx.size.y+fx.size.z*length(fx.relative.xyz))*(.55+1.05*cell.w)*(1.-.52*layer);
    let width = fx.size.x * (.65+.7*fract(cell.w*7.31))*(1.+.85*layer);
    p = streak(p,fx.relative.xyz,q,vec2f(min(len,fx.size.w*dist),width));
    alpha *= (.3+.95*fract(cell.w*3.77+.41))*(1.-.35*layer);
    if (fx.flags.w > 1.5) {
      let pos = project(p);
      alpha *= smoothstep(.27,.75,length(pos.xy/max(.02,pos.w)));
    }
  } else {
    let sz = min(fx.size.x*(.18+2.42*cell.w*cell.w*cell.w),fx.size.y*dist);
    p += (frame.camX.xyz*q.x + frame.camY.xyz*q.y)*sz;
    let glint = pow(sat(dot(delta/dist,frame.sun.xyz)),1.7);
    alpha *= (.34+1.55*glint)*(.14+.86*fract(cell.w*97.31));
    tint = mix(fx.color2.rgb,tint,sat(fract(cell.w*53.7)*.65+glint*.6));
  }
  return Particle(project(p),uv,vec4f(tint,alpha),p,vec4f(0.));
}
@vertex fn effectsVS(@builtin(vertex_index) vertex: u32, @builtin(instance_index) index: u32) -> Particle {
  let corner = array<u32,6>(0,1,2,0,2,3)[vertex];
  let uv = array<vec2f,4>(vec2f(0,0),vec2f(1,0),vec2f(1,1),vec2f(0,1))[corner];
  let kind = u32(fx.flags.x);
  if (kind == 2u) { return sprite(index,uv); }
  if (kind == 3u) { return volume(index,uv); }
  if (kind == 4u) {
    // Depth-test windshield water behind the rear mirror, pillars, wheel
    // and dashboard. Other cameras have drops directly on the lens.
    let z = select(1.,frame.options.w/(1.13-.32*uv.y),frame.right.w==2.);
    return Particle(vec4f(uv*2.-1.,z,1.),uv,vec4f(1.),vec3f(0.),vec4f(0.));
  }
  let base = (index*4u+corner)*select(7u,8u,kind==1u);
  let p = fetch3(base);
  let coord = vec2f(data[base+3u],data[base+4u]);
  var clip = project(p);
  clip.z += .00002 * max(.125,clip.z);
  var alpha = data[base+5u];
  var shape = data[base+6u];
  if (kind == 1u) {
    let age = fx.flags.y-alpha;
    alpha = select(0.,shape*(1.-smoothstep(fx.near.x,fx.near.y,age)),age>=0.);
    shape = data[base+7u];
  }
  return Particle(clip,coord,vec4f(1.,1.,1.,alpha),p,vec4f(shape,0.,0.,0.));
}
fn bead(uv: vec2f, scale: f32, seed: f32, rate: f32, density: f32) -> vec2f {
  var q = vec2f(uv.x*fx.size.x,uv.y)*scale + seed*7.31;
  // Stagger cells from one row to the next to avoid straight dotted columns.
  q.x += 8.*hash(vec2f(floor(q.y),seed));
  let id = floor(q);
  let speed = fx.size.y;
  let live = select(0.,1.,hash(id+seed*13.7) < density);
  let phase = fract(fx.flags.y*rate*(.5+.9*hash(id+3.3))*(1.+2.4*speed)+hash(id+6.6));
  let life = smoothstep(0.,.1,phase)*(1.-smoothstep(.6,1.,phase))*live;
  let r = hash(id+5.1);
  let radius = (.1+.22*r*r*r)*(.6+.4*life);
  let center = vec2f(.5+(.98-2.*radius)*(hash(id+1.7)-.5),
    .41+.28*(hash(id+2.9)-.5)+mix(-.19,.36,speed)*phase);
  let offset = (fract(q)-center)/radius;
  let drop = textureSampleLevel(mask,filtered,saturate(offset*.5+.5),0.).a * life * (1.-smoothstep(.9,1.,length(offset)));
  let trail = exp(-1.6*sq(offset.x/(.26+.22*life)))*exp(min(0.,offset.y)/(1.+7.*speed))*step(offset.y,0.)*life*.4;
  return vec2f(drop,trail);
}
@fragment fn effectsFS(in: Particle) -> @location(0) vec4f {
  let kind = u32(fx.flags.x);
  let d = in.uv*2.-1.;
  let dist = 1./in.clip.w;
  var a = in.col.a;
  var color = in.col.rgb;
  if (kind == 0u) {
    let r = sat(1.-length(d));
    let g = r*r*(3.-2.*r);
    a *= g*pow(g*r,in.info.x)*(1.-smoothstep(60.,140.,dist));
    return vec4f(mix(vec3f(1.),fx.tint.rgb,a),1.);
  }
  if (kind == 1u) {
    let m = textureSample(mask,filtered,in.uv).a*sq(1.-d.y*d.y)*(.8+.2*cos(d.y*21.99));
    a *= m*(1.-smoothstep(170.,330.,dist));
    let core = (1.-smoothstep(.18,.86,abs(d.y)))*m;
    let tint = mix(mix(fx.color.rgb,fx.color2.rgb,core),fx.tint.rgb,in.info.x);
    return vec4f(mix(vec3f(1.),tint,a),1.);
  }
  if (kind == 2u) {
    var uv = in.uv;
    if (fx.flags.w < .5) {
      let ph = in.info.y*37.+in.info.z*2.3;
      uv += .055*vec2f(sin(d.y*4.35+ph)+.45*sin(d.x*9.55-ph*1.7),cos(d.x*3.95-ph)+.45*cos(d.y*8.65+ph*1.3));
    }
    let val = textureSample(mask,filtered,saturate(uv)).a;
    a *= val;
    if (fx.flags.w < .5) {
      let n = frame.camX.xyz*d.x + frame.camY.xyz*d.y + frame.camZ.xyz*sqrt(1.-sat(dot(d,d)));
      let wrap = pow(sat(dot(n,frame.sun.xyz)*.5+.5),1.5);
      let scatter = pow(sat(dot(normalize(in.p-frame.eye.xyz),frame.sun.xyz)),7.);
      let amb = mix(fx.ground.rgb,fx.sky.rgb,sat(n.y*.5+.5))*fx.light.y;
      let sun = fx.sun.rgb * (fx.light.x*fx.light.w)*(wrap*(1.-.58*val) + scatter*fx.light.z*(1.-val*.55));
      color *= mix(amb+sun,vec3f(1.),in.info.x);
    }
    return vec4f(color*a,a*(1.-in.info.x));
  }
  if (kind == 3u) {
    a *= select(exp(-dot(d,d)*3.4), exp(-d.y*d.y*9.) * smoothstep(0.,.26,in.uv.x) * (1.-smoothstep(.66,1.,in.uv.x)),fx.flags.w>.5);
    return vec4f(color*a,a);
  }
  let m = max(bead(in.uv,26.,0.,.2,.16),max(bead(in.uv,44.,3.,.3,.24)*.87,bead(in.uv,72.,7.,.44,.31)*.62));
  let view = select(1.,.83,frame.right.w==2.);
  a = max(m.x,m.y)*mix(1.,.25,smoothstep(.16,.66,in.uv.y))*fx.flags.z*(.25*view);
  color = mix(fx.tint.rgb,fx.color.rgb,sat(m.x*1.7-.55));
  return vec4f(color*a,a);
}
`,Se=class{display;ready;pipelines=[];layout;view;camera;layers=[];uniforms;values;stride;constructor(e){this.display=e;let t=e.device;this.view=t.createBindGroupLayout({entries:[k(0,T|E)]}),this.layout=t.createBindGroupLayout({entries:[k(0,T|E),k(1,T,`read-only-storage`),D(2),O(3)]}),this.stride=Math.max(256,t.limits.minUniformBufferOffsetAlignment)/4,this.values=new Float32Array(this.stride*12),this.uniforms=t.createBuffer({label:`Effect settings`,size:this.values.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.ready=this.compile()}async compile(){let e=this.display.device,t=await R(e,`Vehicle effects`,S+xe),n=e.createPipelineLayout({bindGroupLayouts:[this.view,this.layout]});this.pipelines=await Promise.all([`Decal`,`Particle`,`Atmosphere`,`Raindrops`].map((r,i)=>{let a=i===0?{srcFactor:`dst`,dstFactor:`zero`}:{srcFactor:`one`,dstFactor:i===2?`one`:`one-minus-src-alpha`};return e.createRenderPipelineAsync({label:r,layout:n,vertex:{module:t,entryPoint:`effectsVS`},fragment:{module:t,entryPoint:`effectsFS`,targets:[{format:F,blend:{color:a,alpha:{srcFactor:`zero`,dstFactor:`one`}}},{format:F,writeMask:0},{format:`rgba8unorm`,writeMask:0}]},depthStencil:{format:I,depthWriteEnabled:!1,depthCompare:`greater-equal`}})})),this.display.info.programs.push(...this.pipelines)}attach(e,t,n){let r=this.display.device;this.camera=A(r,this.view,`FX view`,t.binding()),e.traverse(e=>{if(!(`isMesh`in e))return;let t=e,i=t.material,a=t.geometry.attributes,o=i.uniforms,s,c;if(a.aHard)s=0,c=a.position;else if(a.aBirth)s=1,c=a.position;else if(a.aPos)s=2,c=a.aPos;else if(a.aCell)s=3,c=a.aCell;else if(o.uDrop)s=4;else return;let l=c?c.count/(s<2?4:1):1,u=c instanceof p?c.data:c,d=r.createBuffer({label:`VehicleFX stream`,size:u?.array.byteLength??4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),f=this.layers.length*this.stride,m=o.uMap?.value??o.uDrop?.value,h=A(r,this.layout,`Effect source`,{buffer:this.uniforms,offset:f*4,size:256},{buffer:d},m?n.get(m):n.white,s===1?n.repeat:n.clamp);this.layers.push({kind:s,mesh:t,attributes:u,version:-1,count:l,offset:f,group:h,data:d})}),this.layers.sort((e,t)=>e.mesh.renderOrder-t.mesh.renderOrder)}update(){let e=this.display.device.queue,t=this.values;for(let n of this.layers){if(!n.mesh.visible)continue;let{offset:r,mesh:i,kind:a,attributes:o}=n;if(o&&n.version!==o.version){let t=o.array,r=t.buffer;if(n.version!==-1&&o.updateRanges.length)for(let i of o.updateRanges)e.writeBuffer(n.data,i.start*4,r,t.byteOffset+i.start*4,i.count*4);else e.writeBuffer(n.data,0,r,t.byteOffset,t.byteLength);n.version=o.version,o.clearUpdateRanges()}let s=i.material,c=s.uniforms,l=s.defines;t[r]=a,t[r+1]=c.uTime?.value??0,t[r+2]=c.uOpacity?.value??c.uIntensity?.value??1,t[r+3]=l.HD_VOL_PERIPHERY?2:l.HD_VOL_STREAK||l.HD_STREAK?1:0,c.uWind?.value.toArray(t,r+4),c.uCurve?.value.toArray(t,r+8),(c.uLife??c.uNear)?.value.toArray(t,r+12),c.uLight?.value.toArray(t,r+16),(c.uColor??c.uRubber??c.uRim)?.value.toArray(t,r+20),(c.uColor2??c.uCore)?.value.toArray(t,r+24),(c.uTint??c.uScuffColor)?.value.toArray(t,r+28),c.uBox?.value.toArray(t,r+32),c.uBox2?.value.toArray(t,r+36),c.uVel?.value.toArray(t,r+40),c.uAppVel?.value.toArray(t,r+44),c.uSize?.value.toArray(t,r+48),a===4&&(t[r+48]=c.uAspect.value,t[r+49]=c.uSpeed.value),c.uSunColor?.value.toArray(t,r+52),c.uSkyColor?.value.toArray(t,r+56),c.uGroundColor?.value.toArray(t,r+60)}e.writeBuffer(this.uniforms,0,t)}draw(e){let t=this.display.info.render;e.setBindGroup(0,this.camera);for(let n of this.layers){if(!n.mesh.visible||!n.count)continue;let r=n.kind<2?0:n.kind===2?1:n.kind===3?2:3;e.setPipeline(this.pipelines[r]),e.setBindGroup(1,n.group),e.draw(6,n.count),t.calls++,t.triangles+=n.count*2}}dispose(){for(let e of this.layers)e.data.destroy();this.layers.length=0,this.uniforms.destroy()}};async function Ce(e){let t=await x(e);if(!t)return null;try{let e=new ce(t),n=new ye(t),r=new Se(t);return await Promise.all([e.ready,n.ready,r.ready]),{display:t,create(i,a){return new we(i,t,e,n,r,a)}}}catch(e){throw t.dispose(),e}}var we=class{ctx;display;resolve;backend=`webgpu`;gpuName;world;budget;width=0;height=0;internalWidth=0;internalHeight=0;disposed=!1;constructor(e,t,n,r,i,a){this.ctx=e,this.display=t,this.resolve=r,this.gpuName=t.name,this.budget=new be(t.device),this.world=new _e(e,t,n,a,i),this.setSize(t.domElement.width,t.domElement.height)}async warmUp(){this.render(0),await this.display.device.queue.onSubmittedWorkDone(),this.world.frame.reset=!0}setSize(e,t){e===this.width&&t===this.height||(this.budget.resized(e,t),this.width=e,this.height=t,this.resolve.setSize(e,t,this.world.frame))}resetMeasurements(){this.budget.resetMeasurements()}setAdaptive(e){this.budget.setAdaptive(e)}update(e,t){!t.paused&&t.frame>24&&this.budget.update(e)}render(e){if(this.disposed)return;let t=performance.now(),{display:n,budget:r,world:i,resolve:a}=this,{device:o}=n,s=n.info.render;s.calls=s.lines=s.triangles=0;let c=this.internalWidth=Math.max(1,Math.round(this.width*r.scale)),l=this.internalHeight=Math.max(1,Math.round(this.height*r.scale));i.frame.update(c,l,this.width,this.height,e),i.prepare(),r.begin(i.frame.serial);let u=o.createCommandEncoder({label:`Horizon Drive frame`});i.scenery.cull(u,r.stamp(0)),i.shadows(u,r.shadowStamp),i.frame.probeFaces&&i.reflect(u,r.stamp(8));let d=a.scene(u,c,l,r.stamp(3));i.draw(d),d.end(),a.finish(u,r.stamp),r.resolve(u);let f=i.frame.serial%23==1&&i.scenery.sample(u);o.queue.submit([u.finish()]),f&&i.scenery.collect(),this.ctx.paused||i.stream.prefetch(),r.submitted(performance.now()-t)}metrics(){let{stream:e,scenery:t}=this.world;return{...this.budget.metrics(),internal:[this.internalWidth,this.internalHeight],visiblePlants:t.visibleInstances,plants:t.candidates,geometryMB:e.megabytes,peakGeometryMB:e.peakMB,prefetched:e.prefetched,predictedHits:e.predictedHits,demand:e.demand,evicted:e.evicted}}dispose(){this.disposed||(this.disposed=!0,this.resolve.dispose(),this.world.dispose(),this.budget.dispose(),this.display.dispose())}};export{Ce as prepareNative};