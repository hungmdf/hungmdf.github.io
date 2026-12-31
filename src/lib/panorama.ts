import { surfaceLoader, surfaceShader } from './panoramaSurfaces';
type Point = { x: number; y: number };
const turn = Math.PI * 2;
const defaultFov = 1.32;
const maxCanvasSide = 3840;
const maxCanvasPixels = 3840 * 2160;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

const fragment = `
precision highp float;
uniform sampler2D panorama;
uniform vec2 resolution;
uniform vec2 texel;
uniform vec2 angles;
uniform float lens;
const float PI = 3.14159265359;
${surfaceShader}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - resolution) / resolution.y;
  vec3 v = normalize(vec3(uv * lens, 1.0));
  float p = angles.y;
  vec3 pitched = vec3(v.x, v.y * cos(p) + v.z * sin(p), v.z * cos(p) - v.y * sin(p));
  float y = angles.x;
  vec3 ray = vec3(pitched.x * cos(y) + pitched.z * sin(y), pitched.y, pitched.z * cos(y) - pitched.x * sin(y));
  vec2 map = vec2(fract(atan(ray.x, ray.z) / (2.0 * PI) + 0.5), 0.5 - asin(clamp(ray.y, -1.0, 1.0)) / PI);
  vec3 center = texture2D(panorama, map).rgb;
  vec3 nearby = (
    texture2D(panorama, vec2(fract(map.x + texel.x), map.y)).rgb +
    texture2D(panorama, vec2(fract(map.x - texel.x), map.y)).rgb +
    texture2D(panorama, map + vec2(0.0, texel.y)).rgb +
    texture2D(panorama, map - vec2(0.0, texel.y)).rgb
  ) * .25;
  vec3 detail = clamp(center - nearby, vec3(-.075), vec3(.075));
  vec3 surface = finish(center,map,detail);
  gl_FragColor = vec4(clamp(surface + .9 * detail, 0.0, 1.0), 1.0);
}
`;

export function bindPanorama(stage: HTMLElement, canvas: HTMLCanvasElement, onPoint: (point: number) => void) {
  const gl = canvas.getContext('webgl', { alpha: false, depth: false, antialias: false });
  if (!gl) throw new Error('WebGL unavailable');
  const maxViewportSide = Math.min(maxCanvasSide, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);

  function compile(type: number, source: string) {
    const shader = gl!.createShader(type);
    if (!shader) throw new Error('Shader unavailable');
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) throw new Error('Invalid shader');
    return shader;
  }

  const program = gl.createProgram();
  const frame = gl.createBuffer();
  const texture = gl.createTexture();
  if (!program || !frame || !texture) throw new Error('WebGL allocation failed');
  const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 vertex; void main(){gl_Position=vec4(vertex,0.0,1.0);}');
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Invalid panorama program');
  gl.useProgram(program);
  const loadSurfaces = surfaceLoader(gl, program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  gl.bindBuffer(gl.ARRAY_BUFFER, frame);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const vertex = gl.getAttribLocation(program, 'vertex');
  gl.enableVertexAttribArray(vertex);
  gl.vertexAttribPointer(vertex, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const resolution = gl.getUniformLocation(program, 'resolution');
  const texel = gl.getUniformLocation(program, 'texel');
  const angles = gl.getUniformLocation(program, 'angles');
  const lens = gl.getUniformLocation(program, 'lens');
  let markers: { node: HTMLElement; point: number; yaw: number; pitch: number }[] = [];
  let startYaw = 0;
  let defaultPitch = -.12;
  let yaw = 0;
  let pitch = defaultPitch;
  let fov = defaultFov;
  let pending = 0;
  let settled = 0;
  let ready = false;
  const pointers = new Map<number, Point>();

  function draw() {
    pending = 0;
    const { clientWidth: width, clientHeight: height } = stage;
    if (!ready || !width || !height) return;
    const ratio = Math.min(
      devicePixelRatio || 1,
      maxViewportSide / Math.max(width, height),
      Math.sqrt(maxCanvasPixels / (width * height)),
    );
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const aspect = width / height;
    const verticalLens = Math.tan(fov / 2) / clamp(aspect, .78, 1);
    const horizontalLimit = Math.tan(fov / 2 + .23) / aspect;
    // Limit wide-angle stretching on wide screens while using one lens for the image and markers.
    const projection = Math.min(verticalLens, horizontalLimit);
    gl!.viewport(0, 0, pixelWidth, pixelHeight);
    gl!.uniform2f(resolution, pixelWidth, pixelHeight);
    gl!.uniform2f(angles, yaw, pitch);
    gl!.uniform1f(lens, projection);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    for (const marker of markers) {
      const delta = marker.yaw - yaw;
      const rayX = Math.sin(delta) * Math.cos(marker.pitch);
      const rayY = Math.sin(marker.pitch);
      const rayZ = Math.cos(delta) * Math.cos(marker.pitch);
      const depth = rayY * Math.sin(pitch) + rayZ * Math.cos(pitch);
      const x = width / 2 + rayX * height / (2 * projection * depth);
      const y = height / 2 - (rayY * Math.cos(pitch) - rayZ * Math.sin(pitch)) * height / (2 * projection * depth);
      marker.node.hidden = depth <= 0 || x < 18 || x > width - 18 || y < 18 || y > height - 18;
      marker.node.style.left = `${x}px`;
      marker.node.style.top = `${y}px`;
    }
  }

  function update() {
    if (!pending) pending = requestAnimationFrame(draw);
  }

  function move(x = 0, y = 0, zoom = 1) {
    yaw = (yaw + x) % turn;
    pitch = clamp(pitch + y, -1.35, 1.35);
    // Stop before a close-up magnifies the source panorama beyond usable detail.
    fov = clamp(fov * zoom, .9, 1.58);
    update();
    window.clearTimeout(settled);
    if (x || y) settled = window.setTimeout(findPoint, 220);
  }

  function findPoint() {
    if (!ready || pointers.size || !stage.getClientRects().length) return;
    let nearest: (typeof markers)[number] | undefined;
    let alignment = .987;
    for (const marker of markers) {
      const dot = Math.sin(pitch) * Math.sin(marker.pitch) +
        Math.cos(pitch) * Math.cos(marker.pitch) * Math.cos(marker.yaw - yaw);
      if (dot > alignment) {
        nearest = marker;
        alignment = dot;
      }
    }
    if (nearest && !nearest.node.hidden) onPoint(nearest.point);
  }

  function reset() {
    window.clearTimeout(settled);
    pointers.clear();
    yaw = startYaw;
    pitch = defaultPitch;
    fov = defaultFov;
    update();
  }

  async function load(src: string, heading: number, signal: AbortSignal, room: string, sheets: string[]) {
    ready = false;
    reset();
    const bitmap = new Image();
    const compact = src.replace(/-decor-8192\.webp$/, '-decor-4096.webp');
    bitmap.src = maxTextureSize < 8192 ? compact : src;
    await Promise.all([bitmap.decode(), loadSurfaces(room,sheets,signal,bitmap).catch(error => console.warn('Surface preview unavailable',error))]);
    if (signal.aborted) return;
    if (Math.abs(bitmap.naturalWidth / bitmap.naturalHeight - 2) > .025) throw new Error('Invalid panorama ratio');
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, bitmap);
    gl!.uniform2f(texel, 1 / bitmap.naturalWidth, 1 / bitmap.naturalHeight);
    if (gl!.getError() !== gl!.NO_ERROR) throw new Error('Panorama texture unavailable');
    markers = [...stage.querySelectorAll<HTMLElement>('[data-panorama-point]')].map((node) => ({
      node, point: Number(node.dataset.panoramaPoint),
      yaw: (Number(node.dataset.yaw) / 100 - .5) * turn, pitch: (.5 - Number(node.dataset.pitch) / 100) * Math.PI,
    }));
    ready = true;
    defaultPitch = room === 'goc-lam-viec' ? -.26 : -.12;
    startYaw = (heading / 100 - .5) * turn;
    reset();
  }

  stage.addEventListener('pointerdown', (event) => {
    if (!ready || event.button !== 0 || pointers.size >= 2 || (event.target instanceof Element && event.target.closest('button'))) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', (event) => {
    const old = pointers.get(event.pointerId);
    if (!old) return;
    const next = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, next);
    const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const oldGap = Math.hypot(old.x - other.x, old.y - other.y);
      const nextGap = Math.hypot(next.x - other.x, next.y - other.y);
      if (oldGap > 5 && nextGap > 5) move(0, 0, oldGap / nextGap);
      return;
    }
    const speed = 1.6 * fov / Math.max(1, Math.min(stage.clientWidth, stage.clientHeight));
    move((old.x - next.x) * speed, (next.y - old.y) * speed);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    stage.addEventListener(event, (pointer) => {
      if (!pointers.delete(pointer.pointerId) || pointers.size) return;
      window.clearTimeout(settled);
      settled = window.setTimeout(findPoint, 220);
    });
  }
  stage.addEventListener('wheel', (event) => {
    event.preventDefault();
    move(0, 0, Math.exp(clamp(event.deltaY, -80, 80) * .003));
  }, { passive: false });
  stage.addEventListener('keydown', (event) => {
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-.17, 0], ArrowRight: [.17, 0], ArrowUp: [0, .17], ArrowDown: [0, -.17],
    };
    const command = arrows[event.key];
    if (event.target !== stage || !command) return;
    event.preventDefault();
    move(...command);
  });
  new ResizeObserver(update).observe(stage);
  update();
  return {
    load,
    look: move,
    reset,
    focus(point: number) {
      const marker = markers.find((item) => item.point === point);
      if (!ready || !marker) return;
      window.clearTimeout(settled);
      yaw = marker.yaw;
      pitch = marker.pitch;
      update();
    },
  };
}
