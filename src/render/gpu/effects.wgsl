// VehicleFX owns particle births, tyre prints and weather intensity. Read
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
