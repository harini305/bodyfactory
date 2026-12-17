export const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Sends a class, coach or pass to the Visit form, then goes there.
export const ask = (text, number) => {
  window.dispatchEvent(new CustomEvent('bfb:ask', { detail: { text, number } }));
  go('#visit');
};
export const go = (id) => {
  const el = document.querySelector(id);
  if (window.__lenis) window.__lenis.scrollTo(el); else el?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' });
};
let at = null, timer;
// Resting the cursor on an option acts like choosing it. Scrolling under a still cursor changes nothing.
export const onTouch = (fn, wait = 140) => ({
  onPointerMove(e) {
    if (e.pointerType !== 'mouse' || e.buttons || !(e.movementX || e.movementY) || at === e.currentTarget) return;
    at = e.currentTarget; clearTimeout(timer); timer = setTimeout(fn, wait);
  },
  onPointerLeave() { at = null; clearTimeout(timer); },
  onPointerDown() { clearTimeout(timer); },
});
export function program(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const u = {}; return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) };
}
export function texture(gl, img) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  return t;
}
// Waits until a photo whose address is set on demand has arrived.
export const arrived = async (el) => { while (!el.getAttribute('src')) await new Promise((ok) => setTimeout(ok, 16)); await el.decode().catch(() => {}); };
export const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = no; i.src = src; });
// object-fit: cover, as a scale and offset for texture coordinates. fx, fy: 0 to 1 focus, from the top left.
export const cover = (iw, ih, w, h, fx = 0.5, fy = 0.5) => { const a = iw / ih, b = w / h, sx = a > b ? b / a : 1, sy = a > b ? 1 : a / b; return [sx, sy, (1 - sx) * fx, (1 - sy) * (1 - fy)]; };
