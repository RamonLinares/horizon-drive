// Distances stay in track metres, including the final seam on each lap.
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
