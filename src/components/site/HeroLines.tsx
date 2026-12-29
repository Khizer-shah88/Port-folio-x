"use client";

import { useEffect, useRef } from "react";

const MAX_PIXELS = 1_700_000;

const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// The name is treated as a raised shape. Evenly spaced lines are drawn across the
// hero, and each one climbs wherever the surface under it rises.
const FRAGMENT = `#version 300 es
precision highp float;

uniform sampler2D relief;  // r: soft height of the letters, g: tighter copy for shadows
uniform vec2 size;         // hero size in CSS pixels
uniform float ratio;       // device pixels per CSS pixel
uniform float time;
uniform float letter;      // font size of the name
uniform vec3 pointer;      // x, y, strength
uniform vec4 quiet[2];     // boxes to keep clear behind small text
uniform vec3 deep;
uniform vec3 pale;
uniform vec3 glow;
out vec4 color;

float outside(vec2 p, vec4 box) {
  vec2 d = abs(p - (box.xy + box.zw) * 0.5) - (box.zw - box.xy) * 0.5;
  return length(max(d, 0.0));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float gap = clamp(letter * 0.03, 4.5, 8.5);

  vec2 away = p - pointer.xy;
  float near = exp(-dot(away, away) / (letter * letter * 0.55));

  float height = texture(relief, p / size).r;
  float drift = sin(p.x * 0.0042 + p.y * 0.0031 + time * 0.28) * 20.0
              + sin(p.x * 0.0090 - p.y * 0.0065 - time * 0.19) * 8.0;
  float v = (p.y + drift + p.x * 0.05
             + height * letter * 0.17
             + near * pointer.z * letter * 0.10) / gap;

  float density = max(length(vec2(dFdx(v), dFdy(v))), 1e-4);
  float offset = abs(fract(v) - 0.5) / density;
  float halfWidth = 0.75 * ratio;
  float line = 1.0 - smoothstep(halfWidth - 0.5, halfWidth + 0.6, offset);
  line = mix(line, 0.4, smoothstep(0.3, 0.7, density));

  // The pointer acts as a lamp, so the letters' shadows fall away from it.
  vec2 fall = away / (length(away) + letter * 0.4) * 0.075;
  float shade = texture(relief, (p - letter * mix(vec2(0.035, 0.05), fall, pointer.z)) / size).g;
  float clear = min(smoothstep(0.0, 56.0, outside(p, quiet[0])),
                    smoothstep(0.0, 40.0, outside(p, quiet[1])));

  vec3 ground = mix(deep * 0.85, deep * 1.45, smoothstep(0.0, size.x, p.x));
  ground = mix(deep * 0.9, ground, mix(0.25, 1.0, clear));
  ground = mix(ground, glow, near * mix(0.42, 0.68, pointer.z) * mix(0.75, 1.0, clear));
  ground *= 1.0 - 0.72 * shade;

  color = vec4(mix(ground, pale, line * clear * 0.8 * (1.0 - 0.6 * shade)), 1.0);
}`;

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error("Hero background:", gl.getProgramInfoLog(program));
  return null;
}

/** Three box blurs in each direction, which is close to a Gaussian. */
function blur(source: Float32Array, width: number, height: number, radius: number) {
  let from = Float32Array.from(source);
  let to = new Float32Array(source.length);
  const run = (lines: number, length: number, lineStep: number, step: number) => {
    for (let l = 0; l < lines; l++) {
      const start = l * lineStep;
      let sum = 0;
      for (let i = -radius; i < length; i++) {
        if (i + radius < length) sum += from[start + (i + radius) * step];
        if (i - radius - 1 >= 0) sum -= from[start + (i - radius - 1) * step];
        if (i >= 0) to[start + i * step] = sum / (radius * 2 + 1);
      }
    }
    [from, to] = [to, from];
  };
  for (let pass = 0; pass < 3; pass++) {
    run(height, width, width, 1);
    run(width, height, 1, width);
  }
  return from;
}

/** Draws the heading exactly where the browser put it, then softens it into a height map. */
function reliefOf(heading: HTMLElement, hero: DOMRect) {
  const scale = Math.min(1, 900 / hero.width);
  const width = Math.max(1, Math.round(hero.width * scale));
  const height = Math.max(1, Math.round(hero.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const style = getComputedStyle(heading);
  const letter = parseFloat(style.fontSize);
  ctx.scale(scale, scale);
  ctx.font = `${style.fontWeight} ${letter}px ${style.fontFamily}`;
  const ascent = ctx.measureText("H").fontBoundingBoxAscent;

  const texts = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (texts.nextNode()) {
    const node = texts.currentNode as Text;
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      ctx.fillText(node.data[i], box.left - hero.left, box.top - hero.top + ascent);
    }
  }

  const { data } = ctx.getImageData(0, 0, width, height);
  const mask = new Float32Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3];
  const soft = blur(mask, width, height, Math.max(1, Math.round(letter * scale * 0.07)));
  const tight = blur(mask, width, height, Math.max(1, Math.round(letter * scale * 0.018)));
  const pixels = new Uint8Array(mask.length * 4);
  for (let i = 0; i < mask.length; i++) {
    pixels[i * 4] = soft[i];
    pixels[i * 4 + 1] = tight[i];
    pixels[i * 4 + 3] = 255;
  }
  return { pixels, width, height, letter };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255);

/** Engraved lines that flow over the name as if it were raised, with a glow under the pointer. */
export function HeroLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.parentElement;
    const heading = hero?.querySelector("h1");
    const gl = canvas?.getContext("webgl2", { antialias: false });
    if (!canvas || !hero || !heading || !gl) return;
    const program = compile(gl);
    if (!program) return;

    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { time: at("time"), pointer: at("pointer") };

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    }

    const theme = getComputedStyle(document.documentElement);
    gl.uniform3fv(at("deep"), rgb(theme.getPropertyValue("--deep")));
    gl.uniform3fv(at("pale"), rgb(theme.getPropertyValue("--pale")));
    gl.uniform3fv(at("glow"), rgb(theme.getPropertyValue("--glow")));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, pull: 0, toX: 0, toY: 0, toPull: 0 };
    let frame = 0;
    let onScreen = true;
    let gone = false;

    const draw = (ms: number) => {
      gl.uniform1f(uniforms.time, ms / 1000);
      // With no pointer over the hero, the glow wanders slowly by itself.
      const idle = 1 - pointer.pull;
      gl.uniform3f(
        uniforms.pointer,
        pointer.x + Math.sin(ms * 0.0004) * canvas.clientWidth * 0.14 * idle,
        pointer.y + Math.sin(ms * 0.0006) * canvas.clientHeight * 0.16 * idle,
        pointer.pull,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (ms: number) => {
      pointer.x += (pointer.toX - pointer.x) * 0.12;
      pointer.y += (pointer.toY - pointer.y) * 0.12;
      pointer.pull += (pointer.toPull - pointer.pull) * 0.08;
      draw(ms);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (still.matches) draw(0);
      else if (onScreen) frame = requestAnimationFrame(loop);
    };

    const measure = () => {
      if (gone) return;
      const box = hero.getBoundingClientRect();
      // Sharp on phones, but never more pixels than a basic laptop GPU can redraw smoothly.
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (box.width * box.height)));
      canvas.width = Math.round(box.width * ratio);
      canvas.height = Math.round(box.height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const relief = reliefOf(heading, box);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, relief.width, relief.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, relief.pixels,
      );

      const around = (elements: Element[]) => {
        const boxes = elements.map((element) => element.getBoundingClientRect());
        return [
          Math.min(...boxes.map((b) => b.left)) - box.left,
          Math.min(...boxes.map((b) => b.top)) - box.top,
          Math.max(...boxes.map((b) => b.right)) - box.left,
          Math.max(...boxes.map((b) => b.bottom)) - box.top,
        ];
      };
      const intro = around(Array.from(hero.querySelectorAll(".hero-intro")));
      const [, , , menuBottom] = around(Array.from(hero.querySelectorAll("nav a")));
      // The menu's box runs past both sides, so the whole strip along the top stays plain.
      gl.uniform4fv(at("quiet"), [...intro, -100, -100, box.width + 100, menuBottom - 8]);
      gl.uniform2f(at("size"), box.width, box.height);
      gl.uniform1f(at("ratio"), ratio);
      gl.uniform1f(at("letter"), relief.letter);

      if (pointer.toPull === 0) {
        pointer.x = pointer.toX = box.width * 0.3;
        pointer.y = pointer.toY = box.height * 0.45;
      }
      start();
    };

    const move = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      pointer.toX = event.clientX - box.left;
      pointer.toY = event.clientY - box.top;
      pointer.toPull = 1;
    };
    const leave = () => {
      pointer.toPull = 0;
    };

    const size = new ResizeObserver(measure);
    const view = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    size.observe(hero);
    view.observe(hero);
    // The letters change shape when the web font arrives.
    document.fonts.ready.then(measure);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    still.addEventListener("change", start);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      still.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="hero-lines" aria-hidden="true" />;
}
