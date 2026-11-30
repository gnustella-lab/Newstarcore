/*
  Sets up WebGPU once and draws the glass canvas when it is asked to. Unlike the
  reference demo this does not run every frame: the page behind the glass is a still
  picture, so a new frame is only needed after a capture or while the lens is dragged.
*/

import { GLASS_PASS_SHADER } from "./glass-shader.js";
import { GLASS_SHAPE, GLASS_UNIFORM_FLOATS, packGlassUniforms } from "./glass-uniforms.js";

const MASK_FORMAT = "rgba8unorm";

export class GlassRenderer {
  #context;
  #pipeline;
  #sampler;
  #uniformBuffer;
  #uniformData = new Float32Array(GLASS_UNIFORM_FLOATS);
  #bindGroup;
  #pageTexture;
  #maskTexture;

  constructor(device, canvas) {
    this.device = device;
    this.canvas = canvas;

    const format = navigator.gpu.getPreferredCanvasFormat();
    this.#context = canvas.getContext("webgpu");
    this.#context.configure({ device, format, alphaMode: "opaque" });

    const module = device.createShaderModule({ label: "glass pass", code: GLASS_PASS_SHADER });
    this.#pipeline = device.createRenderPipeline({
      label: "glass pass",
      layout: "auto",
      vertex: { module, entryPoint: "vert_main" },
      fragment: { module, entryPoint: "frag_main", targets: [{ format }, { format: MASK_FORMAT }] },
      primitive: { topology: "triangle-list" },
    });

    this.#sampler = device.createSampler({
      addressModeU: "clamp-to-edge",
      addressModeV: "clamp-to-edge",
      minFilter: "linear",
      magFilter: "linear",
    });

    this.#uniformBuffer = device.createBuffer({
      label: "glass uniforms",
      size: this.#uniformData.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
  }

  get hasPage() {
    return this.#bindGroup !== undefined;
  }

  showPage(pageTexture) {
    this.#pageTexture?.destroy();
    this.#pageTexture = pageTexture;
    this.#bindGroup = this.device.createBindGroup({
      layout: this.#pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.#uniformBuffer } },
        { binding: 1, resource: this.#sampler },
        { binding: 2, resource: pageTexture.createView() },
      ],
    });
  }

  render(canvasOnPage, look) {
    if (!this.#bindGroup) return;

    packGlassUniforms(this.#uniformData, canvasOnPage, GLASS_SHAPE, look);
    this.device.queue.writeBuffer(this.#uniformBuffer, 0, this.#uniformData);

    const encoder = this.device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: this.#context.getCurrentTexture().createView(),
          clearValue: { r: 0, g: 0, b: 0, a: 1 },
          loadOp: "clear",
          storeOp: "store",
        },
        {
          view: this.#maskTarget().createView(),
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
          loadOp: "clear",
          storeOp: "store",
        },
      ],
    });
    pass.setPipeline(this.#pipeline);
    pass.setBindGroup(0, this.#bindGroup);
    pass.draw(6, 1);
    pass.end();
    this.device.queue.submit([encoder.finish()]);
  }

  #maskTarget() {
    const { width, height } = this.canvas;
    if (this.#maskTexture?.width === width && this.#maskTexture.height === height) return this.#maskTexture;
    this.#maskTexture?.destroy();
    this.#maskTexture = this.device.createTexture({
      label: "glass mask",
      size: { width, height },
      format: MASK_FORMAT,
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });
    return this.#maskTexture;
  }

  destroy() {
    this.#pageTexture?.destroy();
    this.#maskTexture?.destroy();
    this.#uniformBuffer.destroy();
  }
}
