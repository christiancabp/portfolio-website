import { useEffect, useRef } from 'react'

// A live GLSL halftone: domain-warped fbm noise sampled on a dot grid, so the
// field reads as a flowing, printed "signal" pattern rather than a gradient
// blob. The cursor blooms the dots around it. Raw WebGL (no Three.js) keeps
// this a few KB; it pauses offscreen / in hidden tabs and renders a single
// still frame under prefers-reduced-motion.
//
// Two passes. Every pixel of a dot shares one noise value, the one at its
// cell's centre, so the noise is drawn once per cell into a texture that has
// one texel per cell, and the full-size pass only looks that value up and
// draws the dot. Computing the noise in the full-size pass ran the same five
// fbm calls (about a hundred sin() hashes) for each of the ~290 pixels of a
// cell.

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

// mediump only guarantees 10 bits of precision: not enough for the hash below
// (it multiplies by 43758.5453) or for pixel coordinates on a large canvas,
// and on GPUs that take mediump literally both turn into visible banding.
const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`

// Pass 1: dot size per cell, into the red channel. One fragment is one cell.
const FIELD_FRAG = `${PRECISION}
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseAmt;
uniform float uCell;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

void main() {
  vec2 id = floor(gl_FragCoord.xy);
  vec2 center = (id + 0.5) * uCell;
  vec2 uv = center / uRes.y;
  float t = uTime * 0.045;

  // Two layers of domain warping give the slow, liquid flow.
  vec2 q = vec2(fbm(uv * 1.7 + vec2(0.0, t)), fbm(uv * 1.7 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(uv * 1.3 + 2.4 * q + vec2(1.7, 9.2) + t * 0.7),
                fbm(uv * 1.3 + 2.4 * q + vec2(8.3, 2.8) - t * 0.5));
  float n = fbm(uv * 1.2 + 2.0 * r);

  float v = smoothstep(0.34, 0.72, n);

  // Cursor bloom.
  float d = distance(center, uMouse) / uRes.y;
  v += smoothstep(0.28, 0.0, d) * 0.85 * uMouseAmt;

  // Keep the left (where the copy sits) calmer and fade out toward the bottom.
  float x = center.x / uRes.x;
  v *= mix(0.22, 1.0, smoothstep(0.15, 0.85, x));
  v *= smoothstep(0.0, 0.45, center.y / uRes.y);

  gl_FragColor = vec4(clamp(v, 0.0, 1.0), 0.0, 0.0, 1.0);
}
`

// Pass 2: every pixel reads its cell's value and draws that cell's dot.
const DOTS_FRAG = `${PRECISION}
uniform sampler2D uField;
uniform vec2 uGrid;
uniform vec3 uBg;
uniform vec3 uInk;
uniform float uCell;

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 id = floor(frag / uCell);
  vec2 center = (id + 0.5) * uCell;
  float v = texture2D(uField, (id + 0.5) / uGrid).r;

  float radius = v * uCell * 0.52;
  float dist = length(frag - center);
  float dotMask = 1.0 - smoothstep(radius - 0.9, radius + 0.4, dist);
  dotMask *= step(0.04, v);

  gl_FragColor = vec4(mix(uBg, uInk, dotMask), 1.0);
}
`

// The field drifts slowly, so drawing it more than 60 times a second (a 120 Hz
// screen would ask for double) is battery spent on frames nobody can tell apart.
const MIN_FRAME_MS = 1000 / 60 - 1

function hexToRgb(hex) {
  const h = hex.trim().replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h
  const n = parseInt(full, 16)
  if (Number.isNaN(n)) return [0, 0, 0]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function readColors() {
  const s = getComputedStyle(document.documentElement)
  return { bg: hexToRgb(s.getPropertyValue('--bg')), ink: hexToRgb(s.getPropertyValue('--signal')) }
}

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    // A lost context also fails here, with nothing wrong in the source.
    if (import.meta.env.DEV && !gl.isContextLost()) {
      console.warn('[halftone] shader failed to compile:\n', gl.getShaderInfoLog(sh))
    }
    gl.deleteShader(sh)
    return null
  }
  return sh
}

function link(gl, fragSrc, uniformNames) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc)
  const prog = vs && fs ? gl.createProgram() : null
  if (prog) {
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    // Both programs read the same triangle from attribute slot 0.
    gl.bindAttribLocation(prog, 0, 'p')
    gl.linkProgram(prog)
  }
  // Once linked, the program does not need the shader objects again. Deleting
  // them here only flags them: they are freed together with the program.
  if (vs) gl.deleteShader(vs)
  if (fs) gl.deleteShader(fs)
  if (!prog) return null
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (import.meta.env.DEV && !gl.isContextLost()) {
      console.warn('[halftone] program failed to link:\n', gl.getProgramInfoLog(prog))
    }
    gl.deleteProgram(prog)
    return null
  }
  const u = Object.fromEntries(uniformNames.map((k) => [k, gl.getUniformLocation(prog, k)]))
  return { prog, u }
}

// Everything that lives in the GL context. Built on mount and again after the
// context is restored, because a lost context takes all of it with it.
function createResources(gl) {
  const field = link(gl, FIELD_FRAG, ['uRes', 'uTime', 'uMouse', 'uMouseAmt', 'uCell'])
  const dots = link(gl, DOTS_FRAG, ['uField', 'uGrid', 'uBg', 'uInk', 'uCell'])
  if (!field || !dots) {
    if (field) gl.deleteProgram(field.prog)
    if (dots) gl.deleteProgram(dots.prog)
    return null
  }

  // One triangle that covers the whole viewport.
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  // The per-cell texture. NEAREST: a pixel must read its own cell, not a blend
  // with the neighbours.
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const fbo = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  return { field, dots, buf, tex, fbo }
}

function deleteResources(gl, res) {
  if (!res) return
  gl.deleteProgram(res.field.prog)
  gl.deleteProgram(res.dots.prog)
  gl.deleteBuffer(res.buf)
  gl.deleteTexture(res.tex)
  gl.deleteFramebuffer(res.fbo)
}

export default function HalftoneField({ className = '', maxDpr = 1.5 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl', { antialias: false, premultipliedAlpha: false })
    if (!gl) return // No WebGL → the CSS background behind the canvas shows through.

    let res = createResources(gl)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Capped below the screen's own density: halftone dots are soft-edged, and
    // at 3x a phone would shade four times the pixels for no visible gain.
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    let colors = readColors()
    const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, amt: 0, tamt: 0 }
    const grid = { cell: 1, cols: 1, rows: 1 }
    let raf = 0
    let lastFrame = 0
    let visible = true
    const start = performance.now()

    function draw(time) {
      if (!res || gl.isContextLost()) return
      mouse.x += (mouse.tx - mouse.x) * 0.08
      mouse.y += (mouse.ty - mouse.y) * 0.08
      mouse.amt += (mouse.tamt - mouse.amt) * 0.05

      gl.bindFramebuffer(gl.FRAMEBUFFER, res.fbo)
      gl.viewport(0, 0, grid.cols, grid.rows)
      gl.useProgram(res.field.prog)
      gl.uniform2f(res.field.u.uRes, canvas.width, canvas.height)
      gl.uniform1f(res.field.u.uTime, time)
      gl.uniform2f(res.field.u.uMouse, mouse.x, mouse.y)
      gl.uniform1f(res.field.u.uMouseAmt, mouse.amt)
      gl.uniform1f(res.field.u.uCell, grid.cell)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(res.dots.prog)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, res.tex)
      gl.uniform1i(res.dots.u.uField, 0)
      gl.uniform2f(res.dots.u.uGrid, grid.cols, grid.rows)
      gl.uniform3fv(res.dots.u.uBg, colors.bg)
      gl.uniform3fv(res.dots.u.uInk, colors.ink)
      gl.uniform1f(res.dots.u.uCell, grid.cell)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const resize = () => {
      if (!res || gl.isContextLost()) return
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      grid.cell = Math.round((window.innerWidth < 640 ? 8 : 11) * dpr)
      grid.cols = Math.ceil(canvas.width / grid.cell)
      grid.rows = Math.ceil(canvas.height / grid.cell)
      gl.bindTexture(gl.TEXTURE_2D, res.tex)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        grid.cols,
        grid.rows,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      )
      // Resizing clears the canvas, so repaint now: under reduced motion (or
      // while the loop is paused) nothing else would, and waiting for the
      // loop's next frame shows as a blank flash during a window resize.
      draw(reduce ? 0 : (performance.now() - start) / 1000)
    }

    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (now - lastFrame < MIN_FRAME_MS) return
      lastFrame = now
      draw((now - start) / 1000)
    }
    const play = () => {
      if (!reduce && visible && !document.hidden && !raf && res) raf = requestAnimationFrame(loop)
    }
    const pause = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.tx = (e.clientX - rect.left) * dpr
      mouse.ty = (rect.bottom - e.clientY) * dpr // GL's y axis points up
      if (mouse.x < -1e3) {
        mouse.x = mouse.tx
        mouse.y = mouse.ty
      }
      mouse.tamt = 1
    }
    const onLeave = () => {
      mouse.tamt = 0
    }

    // The browser can take the context away at any time (GPU reset, too many
    // contexts, a long spell in a background tab). preventDefault() is what
    // asks for it back; without it the canvas stays blank for good.
    const onContextLost = (e) => {
      e.preventDefault()
      pause()
      res = null
    }
    const onContextRestored = () => {
      res = createResources(gl)
      resize()
      play()
    }

    // Repaint when the theme flips (.dark on <html>).
    const themeObs = new MutationObserver(() => {
      colors = readColors()
      if (reduce) draw(0)
    })
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) play()
      else pause()
    })
    io.observe(canvas)

    const onVis = () => (document.hidden ? pause() : play())
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    play()

    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      pause()
      io.disconnect()
      ro.disconnect()
      themeObs.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      // Deliberately no loseContext(): StrictMode remounts reuse this same
      // canvas, and getContext() would hand back the already-lost context.
      // Freeing what was allocated in it is enough.
      deleteResources(gl, res)
    }
  }, [maxDpr])

  return (
    <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full ${className}`} />
  )
}
