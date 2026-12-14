// TypeScript's DOM library supplies the WebGPU interfaces and flag types,
// but omits the WebIDL namespaces. These constants are provided by the browser.
declare const GPUShaderStage: Readonly<Record<'VERTEX' | 'FRAGMENT' | 'COMPUTE', GPUShaderStageFlags>>;
declare const GPUBufferUsage: Readonly<Record<
  'MAP_READ' | 'COPY_SRC' | 'COPY_DST' | 'INDEX' | 'VERTEX' | 'UNIFORM' | 'STORAGE' | 'INDIRECT' | 'QUERY_RESOLVE',
  GPUBufferUsageFlags>>;
declare const GPUTextureUsage: Readonly<Record<
  'COPY_SRC' | 'COPY_DST' | 'TEXTURE_BINDING' | 'STORAGE_BINDING' | 'RENDER_ATTACHMENT', GPUTextureUsageFlags>>;
declare const GPUMapMode: Readonly<Record<'READ', GPUMapModeFlags>>;
