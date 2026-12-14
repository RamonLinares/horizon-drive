import * as THREE from 'three';
import type { GameContext } from '../../core/types';
import { textures, rng } from '../../core/Textures';
import type { Terrain } from '../../world/Terrain';
import { propFade, propShader } from '../../world/Props';
import type { Scatter } from '../../world/Scatter';
import type { Environment } from '../Environment';
import type { WebGPUDisplay } from './Display';
import { bind, TextureCache } from './Resources';
import { GeometryStream, type Geometry } from './Geometry';
import { Frame } from './Frame';
import { Materials, type Surface } from './Materials';
import { Pipe, type Pipelines } from './Pipelines';
import { Scenery } from './Scenery';
import type { Effects } from './Effects';

const INSTANCE = 36;
const MAIN = 1, NEAR = 2, FAR = 4, PROBE = 8;
const enum Part { Car, Traffic, Road, Landscape, Props, Grass }
type Mesh = THREE.Mesh | THREE.LineSegments;
interface Draw {
  surface: Surface;
  caster: Surface;
  start: number;
  count: number;
  pipe: Pipe;
  shadow: Pipe;
}
interface Item {
  mesh: Mesh;
  part: Part;
  local: THREE.Sphere;
  world: THREE.Sphere;
  previous: THREE.Matrix4;
  draws: Draw[];
  batched?: THREE.BatchedMesh;
  instanced?: THREE.InstancedMesh;
  batchIndex: number;
  current: THREE.Matrix4;
  last: number;
  key: string;
  proxy: boolean;
  lid: boolean;
  tile: boolean;
  mask: number;
  start: number;
  count: number;
  geo?: Geometry;
  depth: number;
}

function category(mesh: Mesh, m: THREE.Material): Pipe {
  if (m.name === 'tarmac') return Pipe.Road;
  if (m.name === 'kerb') return Pipe.Kerb;
  if (m.name === 'verge') return Pipe.Verge;
  if (m.name === 'terrain' || m.name === 'terrainDistant') return Pipe.Terrain;
  if (m.name === 'harbourWater') return Pipe.Water;
  if ('isLineSegments' in mesh) return Pipe.Line;
  if (m.transparent) {
    if (m.blending === THREE.AdditiveBlending) return Pipe.Additive;
    return m.side === THREE.FrontSide ? Pipe.GlassFront : Pipe.Glass;
  }
  return m.side === THREE.DoubleSide ? Pipe.TwoSided : Pipe.Opaque;
}

function visible(mesh: THREE.Object3D) {
  let obj: THREE.Object3D | null = mesh;
  while (obj) { if (!obj.visible) return false; obj = obj.parent; }
  return true;
}

function ordered(a: Item, b: Item) {
  return a.mesh.renderOrder - b.mesh.renderOrder || b.depth - a.depth;
}

function createNoise(cache: TextureCache) {
  const values = new Uint8Array(256*256*4), rand = rng(11931);
  for (let i = 0; i < values.length; i++) values[i] = rand()*256;
  const noise = new THREE.DataTexture(values,256,256);
  noise.name = 'Atmosphere noise';
  noise.generateMipmaps = true;
  return cache.get(noise);
}

export interface RenderWorld {
  terrain: Terrain;
  scatter: Scatter;
  props: THREE.Object3D;
  effects: THREE.Object3D;
  env: Environment;
}

/** Translate the existing procedural graph without changing any simulation
 * objects. Mesh groups, shadow proxies and rival batches keep their authored
 * transforms, colours and visibility. */
export class World {
  private cache: TextureCache;
  private materials: Materials;
  private items: Item[] = [];
  private tiles: Item[] = [];
  private transparent: Item[] = [];
  private objects = new Float32Array(65536 * INSTANCE);
  private instances: GPUBuffer;
  private views: GPUBindGroup[];
  private heights: GPUBindGroup;
  private lid: GPUBindGroup;
  private lighting: GPUBindGroup;
  private maps: GPUTexture;
  private layers: GPUTextureView[];
  private probe: GPUTexture;
  private probeDepth: GPUTexture;
  private probeZ: GPUTextureView;
  private faces: GPUTextureView[];
  private cursor = 0;
  private lastTile = 0;
  private model = new THREE.Matrix4();
  private tint = new THREE.Color();
  private readonly cameraForward = new THREE.Vector3();
  private readonly delta = new THREE.Vector3();
  readonly frame: Frame;
  readonly scenery: Scenery;
  readonly stream: GeometryStream;

  constructor(private ctx: GameContext, private display: WebGPUDisplay, private pipes: Pipelines,
    private sources: RenderWorld, private effects: Effects) {
    const { env, terrain, scatter, props } = sources;
    const d = display.device;
    const cache = this.cache = new TextureCache(display);
    const stream = this.stream = new GeometryStream(ctx, display);
    this.materials = new Materials(d,cache,pipes.surface,scatter);
    const fields = terrain.renderFields();
    const res = Math.min(ctx.quality.shadowMapSize,1536);
    this.frame = new Frame(d,ctx,env,fields,res,terrain.seaLevelY);
    this.scenery = new Scenery(display,pipes,this.frame,scatter,this.materials,stream,fields.extent);
    this.instances = d.createBuffer({ label:'Object transform history', size:this.objects.byteLength,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    this.views = [0,1,2,3,4,5,6,7,8,9].map(i => bind(d,pipes.view,'View ' + i,this.frame.binding(i),
      { buffer:this.instances },{ buffer:this.scenery.matrices }));
    const noise = createNoise(cache);
    const meadow = cache.get(textures.surface('grass').map!);
    const rock = cache.get(textures.surface('rock').map!);
    const cliff = textures.surface('cliff');
    const strata = cache.get(cliff.map!), relief = cache.get(cliff.normalMap!);
    const fieldSet = (h: THREE.Texture, slopes: THREE.Texture, surface: THREE.Texture) =>
      bind(d,pipes.fields,'Terrain', cache.get(h),cache.get(fields.far),cache.get(slopes),
        cache.get(fields.farData),cache.get(fields.biome),cache.get(surface),meadow,rock,noise,cache.repeat,cache.clamp,
        cache.get(this.scenery.canopy),strata,relief);
    this.heights = fieldSet(fields.height,fields.data,fields.surface);
    this.lid = fields.lid.length ? fieldSet(fields.lid[0],fields.lid[1],fields.lid[2]) : this.heights;
    this.maps = d.createTexture({ label:'Sun cascades', size:[res,res,2], format:'depth32float',
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
    this.layers = [0,1].map(baseArrayLayer => this.maps.createView({ dimension:'2d',baseArrayLayer,arrayLayerCount:1 }));
    const probeSize = ctx.quality.tier === 'low' || ctx.quality.tier === 'medium' ? 128 : 256;
    const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING;
    this.probe = d.createTexture({label:'Local reflections',size:[probeSize,probeSize,7],format:'rgba16float',usage});
    this.probeDepth = d.createTexture({label:'Probe depth',size:[probeSize,probeSize],format:'depth32float',usage});
    this.probeZ = this.probeDepth.createView();
    this.faces = [0,1,2,3,4,5,6].map(baseArrayLayer => this.probe.createView({ dimension:'2d',baseArrayLayer,arrayLayerCount:1 }));
    this.lighting = bind(d,pipes.lighting,'Lights',this.maps.createView({dimension:'2d-array'}),
      d.createSampler({ compare:'less-equal',minFilter:'linear',magFilter:'linear' }),
      cache.get(env.floodLighting.hdFloodMap.value),this.probe.createView({dimension:'2d-array'}));

    ctx.scene.updateMatrixWorld(true);
    this.addGroup(ctx.vehicleModel.object,Part.Car);
    this.addGroup(ctx.traffic.object,Part.Traffic);
    this.addGroup(ctx.road.object,Part.Road);
    this.addGroup(props,Part.Props);
    this.addGroup(scatter.object,Part.Grass);
    this.collectTerrain();
    effects.attach(sources.effects,this.frame,cache);
    cache.flush();
  }

  private addGroup(root: THREE.Object3D, part: Part) {
    root.traverse(obj => {
      if (!('isMesh' in obj || 'isLineSegments' in obj)) return;
      const mesh = obj as Mesh;
      if (part === Part.Grass) {
        const mat = mesh.material as THREE.Material;
        if (mat.name !== 'sc.grass' && mat.name !== 'sc.sward') return;
      }
      if ('isBatchedMesh' in mesh) {
        const batch = mesh as THREE.BatchedMesh;
        for (let i = 0; i < batch.instanceCount; i++) this.add(mesh,part,batch,i);
      } else this.add(mesh,part);
    });
  }

  private collectTerrain() {
    // The quadtree grows its pool lazily. Tile transforms are re-used in
    // different world positions and must never carry an object's velocity.
    const children = this.sources.terrain.object.children;
    for (; this.lastTile < children.length; this.lastTile++) {
      const mesh = children[this.lastTile];
      if ('isMesh' in mesh) this.add(mesh as THREE.Mesh,Part.Landscape);
    }
  }

  private add(mesh: Mesh, part: Part, batched?: THREE.BatchedMesh, batchIndex = -1) {
    const g = mesh.geometry;
    if (!g.attributes.position?.count) return;
    const instanced = 'isInstancedMesh' in mesh ? mesh as THREE.InstancedMesh : undefined;
    const proxy = mesh.name === 'shadowProxy';
    const lid = mesh.name === 'terrain.overburden';
    const tile = mesh.name === 'terrainTile';
    const local = new THREE.Sphere();
    const id = batched?.getGeometryIdAt(batchIndex) ?? -1;
    if (batched) batched.getBoundingSphereAt(id,local);
    else if (instanced && mesh.frustumCulled) {
      if (!instanced.boundingSphere) instanced.computeBoundingSphere();
      local.copy(instanced.boundingSphere!);
    } else {
      if (!g.boundingSphere) g.computeBoundingSphere();
      local.copy(g.boundingSphere!);
    }
    const draws: Draw[] = [];
    const car = part === Part.Car || part === Part.Traffic;
    const append = (material: THREE.Material, start: number, count: number) => {
      const prop = part === Part.Props;
      const surface = this.materials.get((prop && propFade(mesh)) || material,mesh,car);
      const depth = prop && mesh.customDepthMaterial;
      const mode = depth && propShader(depth)?.fade?.mode;
      const caster = depth && mode ? this.materials.get(depth,mesh,false) : surface;
      const pipe = category(mesh,material);
      const shadow = pipe === Pipe.Terrain ? Pipe.GroundShadow
        : material.alphaTest > 0 || mode === 'dither' ? Pipe.CutoutShadow : Pipe.Shadow;
      draws.push({surface,caster,pipe,shadow,start,count});
    };
    if (Array.isArray(mesh.material)) {
      for (const group of g.groups) {
        const m = mesh.material[group.materialIndex ?? 0];
        if (m) append(m,group.start,group.count);
      }
    } else if (batched) {
      const range = batched.getGeometryRangeAt(id)!;
      append(mesh.material,range.start,range.count);
    } else append(mesh.material,0,Infinity);
    if (!draws.length) return;
    const bounds = local.clone().applyMatrix4(mesh.matrixWorld);
    const key = mesh.name || draws[0].surface.material.name || mesh.type;
    const item: Item = {
      mesh,part,local,world:bounds,draws,instanced,batched,batchIndex,key,proxy,lid,tile,
      current:new THREE.Matrix4(),previous:new THREE.Matrix4(),last:-2,
      mask:0,start:0,count:0,depth:0,
    };
    if (part === Part.Props || part === Part.Road) this.stream.register(g,bounds,key);
    if (tile) this.tiles.push(item);
    else this.items.push(item);
  }

  private push(model: THREE.Matrix4, previous: THREE.Matrix4, color: THREE.Color, extra: number) {
    const d = this.objects;
    const offset = this.cursor++ * INSTANCE;
    model.toArray(d,offset);
    previous.toArray(d,offset+16);
    color.toArray(d,offset+32);
    d[offset+35] = extra;
  }

  private prepareItem(item: Item) {
    const { mesh, batched, batchIndex, instanced, world, current, previous } = item;
    const { frame, ctx } = this;
    item.mask = 0;
    if (!visible(mesh) || !mesh.layers.test(ctx.camera.layers) || instanced?.count === 0) return;
    if (batched) {
      if (!batched.getVisibleAt(batchIndex)) return;
      batched.getMatrixAt(batchIndex,current);
      current.premultiply(mesh.matrixWorld);
    } else current.copy(mesh.matrixWorld);
    if (item.tile) {
      const tile = mesh as THREE.Mesh & { boundingSphere: THREE.Sphere };
      world.copy(tile.boundingSphere).applyMatrix4(current);
    } else world.copy(item.local).applyMatrix4(current);
    const uncullable = !mesh.frustumCulled && !batched;
    if (!item.proxy && (uncullable || frame.frustum.intersectsSphere(world))) item.mask |= MAIN;
    if (frame.shadow && mesh.castShadow) {
      if (uncullable || frame.cascades[0].frustum.intersectsSphere(world)) item.mask |= NEAR;
      if (frame.cascades[1].dirty && (uncullable || frame.cascades[1].frustum.intersectsSphere(world))) item.mask |= FAR;
    }
    if (item.part !== Part.Car && item.part !== Part.Grass && item.draws[0].pipe !== Pipe.Line &&
        !item.draws[0].surface.material.transparent && world.distanceToPoint(frame.probeOrigin) < 150) {
      for (let face = 0; face < this.faces.length; face++) {
        if ((frame.probeFaces & (1<<face)) && (item.lid || frame.probeFrusta[face].intersectsSphere(world))) {
          item.mask |= PROBE<<face;
        }
      }
    }
    if (!item.mask) return;
    item.geo = this.stream.get(mesh.geometry,item.key,item.part !== Part.Props && item.part !== Part.Road);
    item.start = this.cursor;
    const color = this.tint.setRGB(1,1,1);
    if (instanced) {
      const spin = mesh.geometry.attributes.aSpin ?? mesh.geometry.attributes.aRand;
      for (let i = 0; i < instanced.count; ++i) {
        instanced.getMatrixAt(i,this.model);
        this.model.premultiply(current);
        if (instanced.instanceColor) instanced.getColorAt(i,color);
        this.push(this.model,this.model,color,spin ? spin.getX(i) : 1);
      }
    } else {
      if (batched) batched.getColorAt(batchIndex,color);
      const history = item.last === frame.serial-1 && frame.history && !item.tile;
      this.push(current,history ? previous : current,color,1);
      previous.copy(current);
    }
    item.last = frame.serial;
    item.count = this.cursor - item.start;
    if (item.mask & MAIN) {
      item.depth = this.delta.subVectors(world.center,ctx.camera.position).dot(this.cameraForward);
      for (const draw of item.draws) {
        if (draw.surface.material.transparent) { this.transparent.push(item); break; }
      }
    }
  }

  prepare() {
    const { ctx } = this;
    ctx.scene.updateMatrixWorld();
    this.collectTerrain();
    ctx.camera.getWorldDirection(this.cameraForward);
    this.transparent.length = 0;
    this.cursor = 0;
    for (const item of this.items) this.prepareItem(item);
    for (const tile of this.tiles) this.prepareItem(tile);
    this.transparent.sort(ordered);
    if (this.cursor*INSTANCE > this.objects.length) throw Error('Instance stream overflow');
    this.display.device.queue.writeBuffer(this.instances,0,this.objects,0,this.cursor*INSTANCE);
    this.materials.update();
    this.effects.update();
    this.cache.flush();
  }

  private drawList(pass: GPURenderPassEncoder, items: Item[], mask: number, blended: boolean) {
    const stats = this.display.info.render;
    const probe = mask >= PROBE;
    const shadow = mask !== MAIN && !probe;
    let lastPipeline = -1, lastMaterial = -1;
    let lastGeo: Geometry | undefined;
    for (const item of items) {
      if (!(item.mask & mask)) continue;
      const geo = item.geo!;
      const range = item.mesh.geometry.drawRange;
      for (const draw of item.draws) {
        const m = draw.surface.material;
        if (!m.visible || (!shadow && (m.transparent !== blended || m.opacity <= 0))) continue;
        const start = Math.max(draw.start,range.start);
        const count = Math.min(geo.count,draw.start+draw.count,item.proxy ? Infinity : range.start+range.count)-start;
        if (count < 1) continue;
        let key = shadow ? draw.shadow : draw.pipe;
        if (probe) {
          if (key === Pipe.Terrain) key = Pipe.ProbeTerrain;
          else if (item.part === Part.Road) key = Pipe.ProbeRoad;
          else key = Pipe.Probe;
        }
        if (key === Pipe.Opaque && item.current.determinant() < 0) key = Pipe.Mirrored;
        if (key !== lastPipeline) pass.setPipeline(this.pipes.render[lastPipeline = key]);
        const material = shadow ? draw.caster : draw.surface;
        if (lastMaterial !== material.id) {
          pass.setBindGroup(1,material.group);
          lastMaterial = material.id;
        }
        if (geo !== lastGeo) { geo.bind(pass); lastGeo = geo; }
        if (item.lid) pass.setBindGroup(2,this.lid);
        pass.drawIndexed(count,item.count,start,0,item.start);
        if (item.lid) pass.setBindGroup(2,this.heights);
        stats.calls++;
        if (key === Pipe.Line) stats.lines += count*item.count/2;
        else stats.triangles += count*item.count/3;
      }
    }
  }

  /** The quadtree uses a shared grid. Contiguous visible transforms can be
   * submitted as one instanced draw, including in the terrain shadow pass. */
  private drawTiles(pass: GPURenderPassEncoder, mask: number) {
    const stats = this.display.info.render;
    let last: Geometry | undefined, start = 0, count = 0;
    for (let i=0; i<=this.tiles.length; i++) {
      const tile = this.tiles[i];
      if (tile && !(tile.mask & mask)) continue;
      if (count && (!tile || tile.start !== start+count || tile.geo !== last)) {
        pass.drawIndexed(last!.count,count,0,0,start);
        stats.calls++;
        stats.triangles += last!.count*count/3;
        count = 0;
      }
      if (!tile) break;
      if (!last || tile.geo !== last) {
        last = tile.geo!;
        pass.setPipeline(this.pipes.render[mask === MAIN ? Pipe.Terrain : mask >= PROBE ? Pipe.ProbeTerrain : Pipe.GroundShadow]);
        pass.setBindGroup(1,tile.draws[0].surface.group);
        last.bind(pass);
      }
      if (!count) start = tile.start;
      count++;
    }
  }

  shadows(encoder: GPUCommandEncoder, times: (index: number) => GPURenderPassTimestampWrites | undefined) {
    if (!this.frame.shadow) return;
    for (let i = 0; i < 2; i++) {
      if (!this.frame.cascades[i].dirty) continue;
      const pass = encoder.beginRenderPass({
        label: i ? 'Far sun' : 'Near sun', colorAttachments: [], timestampWrites: times(i),
        depthStencilAttachment: { view:this.layers[i],depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'store' },
      });
      const mask = i ? FAR : NEAR;
      pass.setBindGroup(0,this.views[i+1]);
      pass.setBindGroup(2,this.heights);
      this.drawList(pass,this.items,mask,false);
      this.drawTiles(pass,mask);
      this.scenery.draw(pass,i + 1);
      pass.end();
    }
  }

  /** Local reflections contain the actual rival liveries, barriers, buildings
   * and the tunnel. A clear texel falls through to the analytical sky. */
  reflect(encoder: GPUCommandEncoder, times?: GPURenderPassTimestampWrites) {
    for (let i=0; i<this.faces.length; i++) {
      if (!(this.frame.probeFaces & (1<<i))) continue;
      const pass = encoder.beginRenderPass({
        label:i === 6 ? 'Rear view' : 'Local reflection',timestampWrites:times,
        colorAttachments:[{view:this.faces[i],loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}],
        depthStencilAttachment:{view:this.probeZ,depthLoadOp:'clear',depthClearValue:0,depthStoreOp:'discard'},
      });
      times = undefined;
      pass.setBindGroup(0,this.views[i+3]);
      pass.setBindGroup(2,this.heights);
      this.drawList(pass,this.items,PROBE<<i,false);
      this.drawTiles(pass,PROBE<<i);
      if (i !== 3) this.scenery.draw(pass,3);
      pass.end();
    }
  }

  draw(pass: GPURenderPassEncoder) {
    pass.setBindGroup(0,this.views[0]);
    pass.setBindGroup(2,this.heights);
    pass.setBindGroup(3,this.lighting);
    this.drawList(pass,this.items,MAIN,false);
    this.scenery.draw(pass,0);
    this.drawTiles(pass,MAIN);
    pass.setPipeline(this.pipes.render[Pipe.Sky]);
    pass.draw(3);
    this.display.info.render.calls++;
    this.display.info.render.triangles++;
    this.drawList(pass,this.transparent,MAIN,true);
    this.effects.draw(pass);
  }

  dispose() {
    this.stream.dispose(); this.materials.dispose(); this.frame.dispose(); this.scenery.dispose();
    this.effects.dispose();
    this.probe.destroy(); this.probeDepth.destroy();
    this.instances.destroy(); this.maps.destroy(); this.cache.dispose();
  }
}
