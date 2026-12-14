import * as THREE from 'three';
import type { GameContext } from '../../core/types';
import type { Environment } from '../Environment';
import { atmosphereUniforms } from '../Sky';
import type { Terrain } from '../../world/Terrain';
import { getCircuitVenue } from '../../world/circuits';

const reversedDepth = new THREE.Matrix4().set(
  1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -0.5, 0.5, 0, 0, 0, 1,
);
const zeroToOne = new THREE.Matrix4().set(
  1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0.5, 0.5, 0, 0, 0, 1,
);
const STRIDE = 320; // floats per view, aligned for uniform binding offsets

/** Fit the near cascade to the car and road, snapping its origin to the
 * shadow lattice so small camera movements can't crawl across the bodywork. */
class Cascade {
  readonly vp = new THREE.Matrix4();
  readonly frustum = new THREE.Frustum();
  private camera: THREE.OrthographicCamera;
  private aim = new THREE.Vector3();
  private position = new THREE.Vector3();
  private light = new THREE.Vector3();
  private view = new THREE.Matrix4();
  private clip = new THREE.Matrix4();
  dirty = true;

  constructor(readonly radius: number, private reach: number, private resolution: number) {
    this.camera = new THREE.OrthographicCamera(-radius, radius, radius, -radius, 0.2, 900);
  }

  update(eye: THREE.PerspectiveCamera, sun: THREE.Vector3, refresh: boolean) {
    const aim = eye.getWorldDirection(this.aim).multiplyScalar(this.reach).add(eye.position);
    this.dirty = refresh || this.light.dot(sun) < 0.99999 || aim.distanceToSquared(this.position) > (0.08 * this.radius) ** 2;
    if (!this.dirty) return;
    this.position.copy(aim);
    this.light.copy(sun);
    const cam = this.camera;
    cam.position.copy(aim).addScaledVector(sun, 450);
    cam.lookAt(aim);
    cam.updateMatrixWorld();
    this.view.copy(cam.matrixWorldInverse);
    const e = this.view.elements, step = 2 * this.radius / this.resolution;
    e[12] = Math.round(e[12] / step) * step;
    e[13] = Math.round(e[13] / step) * step;
    this.clip.multiplyMatrices(cam.projectionMatrix, this.view);
    this.frustum.setFromProjectionMatrix(this.clip);
    this.vp.multiplyMatrices(zeroToOne, this.clip);
  }
}

function halton(i: number, base: number) {
  let r = 0, w = 1;
  for (; i > 0; i = Math.floor(i / base)) {
    w /= base;
    r += w * (i % base);
  }
  return r - 0.5;
}

/** One packed upload per frame. Shadow passes share the world, swapping
 * only the view-projection and disabling jitter. */
export class Frame {
  private data = new Float32Array(STRIDE * 10);
  // One face per frame in steady state. Opposite azimuths are sampled on
  // adjacent frames. On a teleport the probe is rebuilt in one submission.
  private probeCamera = new THREE.PerspectiveCamera(90, 1, .14, 155);
  // Six local cube faces and a seventh, rectangular rear view. Rendering
  // into a square layer keeps it in the same texture binding as the cube.
  private mirror = new THREE.PerspectiveCamera(20, .205/.051, .2, 155);
  private probeMatrix = new THREE.Matrix4();
  private look = new THREE.Vector3();
  readonly probeFrusta = Array.from({length:7}, () => new THREE.Frustum());
  readonly probeOrigin = new THREE.Vector3();
  probeFaces = 0;
  private face = 0;
  private lastProbe = new THREE.Vector3(Infinity, Infinity, Infinity);
  readonly buffer: GPUBuffer;
  readonly view = new THREE.Matrix4();
  readonly frustum = new THREE.Frustum();
  private lastVP = new THREE.Matrix4();
  private inverse = new THREE.Matrix4();
  private vector = new THREE.Vector3();
  private lastEye = new THREE.Vector3();
  private lastRotation = new THREE.Quaternion();
  private venue = getCircuitVenue();
  private mode = -1;
  private previousTime = -1;
  private previousSun = new THREE.Vector3();
  private previousWeather = -1;
  private previousExposure = -1;
  private previousShadow = false;
  private cabin?: THREE.PointLight;
  private tail?: THREE.PointLight;
  readonly cascades: [Cascade, Cascade];
  shadow = false;
  history = false;
  reset = true;
  serial = 0;

  constructor(private device: GPUDevice, private ctx: GameContext, private env: Environment,
    fields: ReturnType<Terrain['renderFields']>, shadowRes: number, seaLevel?: number) {
    this.buffer = device.createBuffer({ label: 'View and lights', size: this.data.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.cascades = [new Cascade(30, 15, shadowRes), new Cascade(146, 87, shadowRes)];
    this.data.set([ctx.road.length, +('circuit' === this.venue.style), +(this.venue.street === true), seaLevel ?? -999], 112);
    this.data.set([fields.extent, fields.root, fields.farStart, fields.farEnd], 148);
    this.data.set([fields.divisions, fields.skirtMin, fields.skirtFrac, fields.cell], 152);
    this.data[158] = fields.lidOrigin;
    ctx.vehicleModel.object.traverse(child => {
      if (!(child instanceof THREE.PointLight)) return;
      if (child.color.r > child.color.b) this.tail = child;
      else this.cabin = child;
    });
  }

  private updateProbe(refresh: boolean, constrained: boolean) {
    const { data:d, probeCamera:camera, probeOrigin:origin, ctx } = this;
    origin.copy(ctx.physics.position);
    origin.y += .88;
    const cut = refresh || this.lastProbe.distanceToSquared(origin) > 25;
    this.lastProbe.copy(origin);
    // When the governor has exhausted the normal shading range, update
    // the rolling probe at half rate. Always rebuild it after a camera cut.
    this.probeFaces = cut ? 63 : constrained && (this.serial & 1) ? 0 : 1 << this.face;
    if (this.mode === 2) this.probeFaces |= 64;
    origin.toArray(d, 248);
    d[251] = this.probeFaces;
    d[252] = 1 / this.cascades[0].radius;
    d[253] = 1 / this.cascades[1].radius;
    d[254] = +this.cascades[1].dirty;
    d[255] = camera.far;
    if (this.probeFaces & 63) this.face = (this.face+1)%6;
    for (let i=0;i<6;i++) {
      if (!(this.probeFaces & (1<<i))) continue;
      const sign = i%2 ? -1 : 1;
      this.look.set(0,0,0).setComponent(i>>1,sign).add(origin);
      if ((i>>1) === 1) camera.up.set(0,0,sign);
      else camera.up.set(0,1,0);
      camera.position.copy(origin);
      camera.lookAt(this.look);
      camera.updateMatrixWorld();
      this.writeProbe(camera,i);
    }
    if (this.probeFaces & 64) {
      this.mirror.position.copy(origin);
      this.mirror.quaternion.copy(ctx.physics.quaternion);
      this.mirror.rotateX(-.046);
      this.mirror.updateMatrixWorld();
      this.writeProbe(this.mirror,6);
    }
  }

  private writeProbe(camera: THREE.PerspectiveCamera, index: number) {
    const d = this.data;
    this.probeMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    this.probeFrusta[index].setFromProjectionMatrix(this.probeMatrix);
    this.probeMatrix.premultiply(reversedDepth);
    const offset = (3+index)*STRIDE;
    d.copyWithin(offset,0,STRIDE);
    this.probeMatrix.toArray(d,offset);
    camera.position.toArray(d,offset+80);
    d[offset+108] = d[offset+109] = 0;
  }

  /** Contact shadows have to work under the floodlights too. Reuse the
   * collision footprints. The height check excludes grade-separated roads. */
  private footprints() {
    const { ctx, data:d } = this;
    const { bodies, racers } = ctx.traffic;
    d.copyWithin(176,136,140);
    d[180] = d[140]; d[181] = d[142]; d[182] = 2.21; d[183] = .94;
    let count = 1;
    if (bodies) for (const body of bodies) {
      const centre = racers[body.racerIndex]?.worldPosition;
      if (!centre || centre.distanceToSquared(ctx.camera.position) > 125*125) continue;
      const i = 176 + 8*count;
      d[i] = body.x; d[i+1] = centre.y; d[i+2] = body.z; d[i+3] = 0;
      d[i+4] = Math.sin(body.headingY); d[i+5] = Math.cos(body.headingY);
      d[i+6] = body.halfLength; d[i+7] = body.halfWidth;
      if (++count === 8) break;
    }
    d[175] = count;
  }

  binding(index = 0) { return { buffer: this.buffer, offset: index * STRIDE * 4, size: STRIDE * 4 }; }
  update(width: number, height: number, outW: number, outH: number, dt: number) {
    const { ctx, env, data: d } = this;
    const c = ctx.camera, s = env.state, p = ctx.physics;
    c.updateMatrixWorld();
    this.view.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.view);
    this.view.premultiply(reversedDepth);

    // Invalidate on a cut, teleport, restart, pause/resume gap or a jump in
    // lighting. Ordinary velocity, camera spring and exposure motion reproject.
    const now = performance.now();
    this.history = !this.reset && this.mode === ctx.cameraRig.mode &&
      now - this.previousTime < 130 && c.position.distanceToSquared(this.lastEye) < 100 &&
      Math.abs(c.quaternion.dot(this.lastRotation)) > 0.965 &&
      s.sunDirection.dot(this.previousSun) > 0.995 &&
      Math.abs(this.previousWeather - s.rain) < 0.12 &&
      Math.abs(this.previousExposure - s.exposure) < s.exposure * 0.15;
    this.reset = false;
    this.mode = ctx.cameraRig.mode;
    this.previousTime = now;
    this.previousSun.copy(s.sunDirection);
    this.previousWeather = s.rain;
    this.previousExposure = s.exposure;
    this.shadow = s.sunIntensity > 0.075 && s.sunDirection.y > 0.012;
    if (this.shadow) {
      this.cascades[0].update(c, s.sunDirection, true);
      this.cascades[1].update(c, s.sunDirection, !this.previousShadow || !this.history || this.serial % 4 === 0);
    }
    this.previousShadow = this.shadow;
    this.view.toArray(d, 0);
    (this.history ? this.lastVP : this.view).toArray(d, 16);
    this.inverse.copy(this.view).invert().toArray(d, 32);
    this.cascades[0].vp.toArray(d, 48);
    this.cascades[1].vp.toArray(d, 64);
    c.position.toArray(d, 80);
    d[260] = d[83];
    if (!ctx.paused) d[83] = ctx.time;
    // Keep material motion continuous across pauses and camera cuts.
    if (!this.history || d[83]-d[260] > .1) d[260] = d[83];
    d[261] = +ctx.quality.ssao;
    d[262] = +ctx.quality.depthOfField;
    d[263] = +ctx.quality.bloom;
    s.sunDirection.toArray(d, 84); d[87] = s.sunIntensity;
    s.sunColor.toArray(d, 88); d[91] = s.daylight;
    s.skyColor.toArray(d, 92); d[95] = s.exposure;
    s.groundColor.toArray(d, 96); d[99] = s.fogDensity;
    d[100] = s.cloudCover; d[101] = s.rain; d[102] = ctx.road.surfaceWetness ?? env.wetness; d[103] = s.windSpeed;
    d[104] = width; d[105] = height; d[106] = outW; d[107] = outH;
    const index = this.serial % 16 + 1;
    d[108] = halton(index, 2) / width;
    d[109] = halton(index, 3) / height;
    d[110] = +this.history; d[111] = dt;
    d[116] = Math.sin(s.windDirection); d[117] = Math.cos(s.windDirection);
    d[118] = p.telemetry.speedAbs; d[119] = ctx.quality.motionBlur ? Math.min(1, p.telemetry.speedAbs / 60) : 0;
    const f = env.floodLighting;
    f.hdFloodRect.value.toArray(d, 120);
    f.hdFloodY.value.toArray(d, 124);
    f.hdFloodTint.value.toArray(d, 128); d[131] = f.hdBoreView.value;
    f.hdFloodTune.value.toArray(d, 132);
    p.position.toArray(d, 136); d[139] = p.telemetry.brake;
    this.vector.set(0, 0, 1).applyQuaternion(p.quaternion).toArray(d, 140);
    d[143] = Math.max(1 - s.daylight, s.rain * 0.65, (1 - THREE.MathUtils.smoothstep(s.sunDirection.y, 0.03, 0.25)) * 0.6);
    this.vector.set(-1, 0, 0).applyQuaternion(p.quaternion).toArray(d, 144);
    d[147] = this.mode;
    d[156] = this.shadow ? 1 - s.cloudCover * s.cloudCover * 0.35 - s.rain * 0.15 : 0;
    d[157] = this.serial; d[159] = c.near;
    const ce = c.matrixWorld.elements, pe = c.projectionMatrix.elements;
    for (let i = 0; i < 12; i++) d[160+i] = ce[i];
    d[163] = 1 / pe[0]; d[167] = 1 / pe[5]; d[171] = c.far;
    (this.history ? this.lastEye : c.position).toArray(d, 172);
    this.footprints();
    // Environment integrates wind gusts for both renderers. Position is a
    // cumulative distance, never current speed times total race duration.
    const { uCloudDrift:drift, uCloudScale:unit } = atmosphereUniforms;
    d[256] = drift.value.x / unit.value;
    d[257] = drift.value.y / unit.value;
    if (this.tail) {
      this.tail.getWorldPosition(this.vector).toArray(d,240);
      d[243] = this.tail.intensity;
    }
    if (this.cabin) {
      this.cabin.getWorldPosition(this.vector).toArray(d,244);
      d[247] = this.cabin.intensity;
    }
    this.lastVP.copy(this.view);
    this.lastEye.copy(c.position);
    this.lastRotation.copy(c.quaternion);
    if (this.shadow) {
      for (let i = 0; i < 2; i++) {
        const offset = (i+1) * STRIDE;
        d.copyWithin(offset, 0, STRIDE);
        this.cascades[i].vp.toArray(d, offset);
        d[offset+108] = d[offset+109] = 0;
      }
    }
    this.updateProbe(!this.history && this.serial !== 1, width < .81*outW);
    this.device.queue.writeBuffer(this.buffer,0,d);
    this.serial++;
  }

  dispose() { this.buffer.destroy(); }
}
