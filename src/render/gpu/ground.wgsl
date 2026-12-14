fn cubic(t: f32) -> vec4f {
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
