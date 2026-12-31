// Coordinates in a 2048 × 1024 equirectangular projection, relative to (512,256).
// One channel per materialUses entry. Negative lengths run the grain vertically.
type Face = [path: string, referenceLight: number, sheetLength: number, depthScale?: number];
const rooms: Record<string, Face[]> = {
  'noi-that-go-soi': [
    [`M354 155 Q525 150 700 160 V326 H354 Z
      M229 56 L353 45 V326 H229Z M237 261 L287 261 L295 290 H237Z
      M264 300 L342 298 V322 H264Z M307 144 L352 142 V180 H307Z
      M294 216 L328 216 V238 H294Z M277 102 L317 98 V119 H277Z
      M414 217 H496 V323 H414 Z
      M646 279 H665 Q663 285 666 286 C682 290 682 313 666 324 H645
      C630 312 630 291 646 286 Q648 284 646 279Z
      M396 287 H403 V296 Q411 300 406 324 H393 Q387 301 396 296Z
      M377 304 H383 V306 Q393 308 386 323 H374 Q368 309 377 306Z
      M229 326 Q530 328 832 321 V379 Q560 410 281 391 V366 Q281 356 229 356Z`, 131, -470],
    ['M357 45 Q599 29 832 83 V320 L701 325 V160 Q529 149 357 154Z', 182, 480],
    [Array.from({length: 13}, (_, i) => {
      const x = [41,59,76,91,106,121,136,151,165,178,190,202,213][i];
      const top = 11 + .00135 * (x-41)**2;
      const bottom = [321,319,318,322,323,325,319,316,351,353,354,354,355][i];
      return `M${x} ${top}h${i < 2 ? 12 : 10}V${bottom}H${x}Z`;
    }).join(' ') + ' M41 11 Q147 13 227 56 V64 Q128 19 41 19Z', 146, -460],
  ],
  'bep-can-ho': [
    [`M326 343 Q504 343 696 332 V478 Q494 508 326 505Z
      M24 335 L151 345 V471 L24 450Z`, 132, -525],
    [`M167 29 Q242 16 320 14 V62 Q234 64 167 74Z
      M322 36 Q530 29 746 68 Q837 18 890 -2 L958 25 V51 L973 56 V204
      Q869 197 746 208 L651 205 V181 L441 175 V201 H322Z`, 194, 480],
    [`M696 332 Q871 395 1037 423 L1028 519 L1102 537 L1112 432
      Q1227 439 1337 422 V607 Q1154 655 928 601 Q789 568 696 478Z`, 130, -525],
  ],
  'tu-ao-phong-ngu': [
    ['M336 45 Q515 32 689 43 V470 Q511 480 336 468Z', 182, -510],
    [`M232 55 L335 45 V469 L232 459Z M243 239 H299 V284 H243Z
      M246 326 Q253 312 329 319 V356 H246Z M256 178 L328 173 V208 H256Z
      M247 385 L330 369 V437 Q320 453 260 445Z M271 108 H316 V133 H271Z`, 110, -450],
    [`M690 269 L1016 267 V333 L1005 333 L982 285 L968 287 L967 280
      L892 288 L876 282 L822 289 L764 291 L716 285 L733 345 L690 351Z
      M690 426 L777 523 V557 L690 461Z`, 100, 480],
  ],
  'goc-lam-viec': [
    [`M242 346 L281 322 L308 322 Q336 340 362 321 L384 319 Q412 349 446 316
      L465 316 L463 337 L598 336 L583 315 H610 L608 327 H643 V316
      L661 316 L690 339 L745 337 L741 324 L757 324 L758 313 L838 340
      V532 L825 534 L826 352 Q612 367 393 365 Q379 354 320 353 L249 341 L249 359 H242Z
      M244 360 L263 401 L256 402 L256 555 L245 553Z M276 473 L309 488 L276 493Z`, 164, 590, 3.2],
    ['M633 363 L824 355 V526 L680 560 L633 503Z', 187, 450],
    [`M306 101 Q534 95 761 111 V120 L740 130 Q527 119 307 125Z
      M301 190 Q543 187 761 192 V201 Q535 206 301 201Z`, 160, 525],
  ],
};

export const surfaceShader = `
uniform sampler2D zones, sheet0, sheet1, sheet2, illumination;
uniform vec3 face0, face1, face2;
uniform float enabled;
vec3 finish(vec3 original, vec2 map, inout vec3 detail) {
  vec2 pos = map * vec2(2048.,1024.) - vec2(512.,256.);
  vec2 region = pos / vec2(1344.,672.);
  if (enabled < .5 || any(lessThan(region,vec2(0.))) || any(greaterThan(region,vec2(1.)))) return original;
  vec3 mask = texture2D(zones,region).rgb;
  float amount = max(mask.r,max(mask.g,mask.b));
  if (amount < .001) return original;
  vec3 face = mask.r == amount ? face0 : (mask.g == amount ? face1 : face2);
  vec2 coords = face.y < 0. ? pos.yx : pos;
  coords.y *= face.z;
  vec2 uv = 1. - abs(mod(coords * vec2(1.,2.) / abs(face.y),2.) - 1.);
  vec3 sampleColor = mask.r == amount ? texture2D(sheet0,uv).rgb :
    (mask.g == amount ? texture2D(sheet1,uv).rgb : texture2D(sheet2,uv).rgb);
  float light = dot(original,vec3(.299,.587,.114));
  // Keep shadow edges, highlights, grooves and objects in front of the wood.
  float warmth = original.r - original.b;
  if (face.x < 180.) {
    amount *= smoothstep(.09,.28,warmth) * smoothstep(.012,.12,original.r-original.g);
    amount *= smoothstep(.015,.1,original.g-original.b);
  }
  amount *= smoothstep(.065,.24,light) * (1.-smoothstep(.87,1.,light));
  // Separate broad illumination from the knots and grain of the photographed panel.
  // Restore sharp edges only at deep joints, silhouettes and hard cast shadows.
  float ambient = dot(texture2D(illumination,map).rgb,vec3(.299,.587,.114));
  float edge = smoothstep(.095,.21,abs(light-ambient));
  if (face.x < 180.) {
    float hardware = 1. - smoothstep(.17,.37,warmth);
    edge = max(edge,hardware);
    light = mix(ambient, light, .09 + .91*edge);
    detail *= 1. - amount * (1. - edge);
  }
  // Anchor diffuse midtones to the sheet's sRGB, without a second warm tint.
  // Leave stronger contrast at real joints, hard shadows and direct sunlight.
  float exposure = light * 255. / face.x - 1.;
  float contrast = mix(.24, .94, max(edge, smoothstep(.11,.42,abs(exposure))));
  vec3 lit = sampleColor * (1. + exposure * contrast);
  return mix(original,lit,amount);
}
`;

export function surfaceLoader(gl: WebGLRenderingContext, program: WebGLProgram) {
  const enabled = gl.getUniformLocation(program,'enabled');
  const slots = ['zones','sheet0','sheet1','sheet2','illumination'].map((name,i) => {
    const texture = gl.createTexture();
    gl.uniform1i(gl.getUniformLocation(program,name),i+1);
    gl.activeTexture(gl.TEXTURE1+i);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    return texture;
  });
  gl.activeTexture(gl.TEXTURE0);
  return async (id:string, urls:string[], signal:AbortSignal, panorama:HTMLImageElement) => {
    gl.uniform1f(enabled,0);
    const faces = rooms[id];
    if (!faces || !urls.every(Boolean) || urls.length !== faces.length) return;
    const sheets = await Promise.all(urls.map(async url => {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    }));
    await panorama.decode();
    if (signal.aborted) return;
    const mask = document.createElement('canvas');
    const scale = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? 3 : 1;
    mask.width = 1344*scale;
    mask.height = 672*scale;
    const ctx = mask.getContext('2d',{alpha:false})!;
    ctx.scale(scale,scale);
    faces.forEach(([path,light,length,depth=1],i) => {
      ctx.fillStyle = ['red','lime','blue'][i];
      ctx.fill(new Path2D(path), id === 'noi-that-go-soi' && i === 2 ? 'nonzero' : 'evenodd');
      gl.uniform3f(gl.getUniformLocation(program,'face'+i),light,length,depth);
    });
    const light = document.createElement('canvas');
    light.width = 384;
    light.height = 192;
    const lighting = light.getContext('2d',{alpha:false})!;
    lighting.imageSmoothingQuality = 'high';
    lighting.drawImage(panorama,0,0,light.width,light.height);
    try {
      [mask,...sheets,light].forEach((image,i) => {
        gl.activeTexture(gl.TEXTURE1+i);
        gl.bindTexture(gl.TEXTURE_2D,slots[i]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      });
      if (gl.getError() === gl.NO_ERROR) gl.uniform1f(enabled,1);
    } finally {
      gl.activeTexture(gl.TEXTURE0);
    }
  };
}
