@group(0) @binding(1) var source: texture_2d<f32>;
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
