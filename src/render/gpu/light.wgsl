@group(3) @binding(0) var shadowMaps: texture_depth_2d_array;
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
