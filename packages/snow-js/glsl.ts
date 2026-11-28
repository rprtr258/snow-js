export const VERTEX_GLSL = `
attribute vec3 aVertexPosition;

void main() {
  gl_Position = vec4(aVertexPosition, 1.0);
}
`;

type GlOption = {
  renderHook: () => void,
};

function createShader(ctx: WebGLRenderingContext, type: GLenum, source: string): WebGLShader {
  const shader = ctx.createShader(type);
  if (!shader)
    throw new Error(`Invalid shader type: ${type}`);

  ctx.shaderSource(shader, source);
  ctx.compileShader(shader);

  if (ctx.getShaderParameter(shader, ctx.COMPILE_STATUS) !== true)
    throw new Error(`An error occurred compiling the shaders: ${ctx.getShaderInfoLog(shader)}`);

  return shader;
}

/* eslint-disable @stylistic/list-style -- the vertex buffer is deliberately laid out as x,y,z rows */
const positions = [
  -1.0, -1.0, 1.0,
  -1.0, -1.0, 1.0,
  -1.0,  1.0, 1.0,
  -1.0,  1.0, 1.0,
];
/* eslint-enable @stylistic/list-style */

type GL = {
  ctx: WebGLRenderingContext,
  programInfo: {
    attribs: {
      vertexPosition: number,
    },
    uniforms: {
      resolution: WebGLUniformLocation | null,
      time: WebGLUniformLocation | null,
      mouse: WebGLUniformLocation | null,
    } & Record<string, WebGLUniformLocation | null>,
  },
  running: boolean,
  // Deletes the program so the canvas's context can be reused by a new one.
  dispose(): void,
};

export function createGL(
  el: HTMLCanvasElement,
  vertexShaderSource: string,
  fragmentShaderSource: string,
  options: GlOption,
  keys: string[],
): GL {
  const ctx = el.getContext("webgl");
  if (!ctx)
    throw new Error("Unable to initialize WebGL. Your browser or machine may not support it.");

  const vertexShader = createShader(ctx, ctx.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(ctx, ctx.FRAGMENT_SHADER, fragmentShaderSource);

  const program = ctx.createProgram();
  if (program === null)
    throw new Error(`Failed to compile WebGL program: ${ctx.getProgramInfoLog(program)}`);

  ctx.attachShader(program, vertexShader);
  ctx.attachShader(program, fragmentShader);
  ctx.linkProgram(program);
  ctx.useProgram(program);
  if (ctx.getProgramParameter(program, ctx.LINK_STATUS) !== true)
    throw new Error("Unable to initialize the shader program: " + ctx.getProgramInfoLog(program));

  const programInfo: GL["programInfo"] = {
    attribs: {
      vertexPosition: ctx.getAttribLocation(program, "aVertexPosition"),
    },
    uniforms: {
      resolution: ctx.getUniformLocation(program, "iResolution"),
      time: ctx.getUniformLocation(program, "iTime"),
      mouse: ctx.getUniformLocation(program, "iMouse"),
      ...Object.fromEntries(keys.map((k) => [k, ctx.getUniformLocation(program, k)])),
    },
  };

  const initBuffers = (): void => {
    const positionBuffer = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, positionBuffer);
    ctx.bufferData(
      ctx.ARRAY_BUFFER,
      new Float32Array(positions),
      ctx.STATIC_DRAW,
    );

    const vertexPositionLocation = programInfo.attribs.vertexPosition;
    ctx.enableVertexAttribArray(vertexPositionLocation);
    ctx.vertexAttribPointer(vertexPositionLocation, 2, ctx.FLOAT, false, 0, 0);
  };

  const pxratio = 0.8;
  const resize = (): void => {
    const {innerWidth: width, innerHeight: height} = window;

    el.width = width * pxratio;
    el.height = height * pxratio;
    ctx.viewport(0, 0, width * pxratio, height * pxratio);

    el.style.width = width + "px";
    el.style.height = height + "px";
    ctx.uniform2fv(programInfo.uniforms.resolution, [width * pxratio, height * pxratio]);

    initBuffers();
  };

  let innerRunning = false;
  const render = (): void => {
    if (innerRunning)
      requestAnimationFrame(render);

    options.renderHook();
    ctx.drawArrays(ctx.TRIANGLES, 0, 6);
  };

  // Stable handler identities: removeEventListener only works when the
  // listener is the same function that was added.
  const onMouseMove = (event: MouseEvent): void => {
    ctx.uniform2f(programInfo.uniforms.mouse, event.x, event.y);
  };
  const onResize = (): void => {
    resize();
  };
  const addListeners = (): void => {
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("resize", onResize);
  };
  const removeListeners = (): void => {
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("resize", onResize);
  };

  resize();

  return {
    ctx,
    programInfo,
    get running(): boolean {
      return innerRunning;
    },
    set running(value: boolean) {
      if (!innerRunning && value) {
        addListeners();
        // Sync canvas/viewport with window resizes that happened while stopped.
        resize();
        requestAnimationFrame(render);
      } else if (innerRunning && !value)
        removeListeners();
      innerRunning = value;
    },
    dispose(): void {
      removeListeners();
      ctx.deleteProgram(program);
    },
  };
}
