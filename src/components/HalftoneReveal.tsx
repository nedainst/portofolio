"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface HalftoneRevealProps {
  src: string;
  alt: string;
  theme?: "light" | "dark";
  fit?: "contain" | "cover";
  mode?: "mono" | "duotone" | "color";
  cellSize?: number;
  angle?: number;
  dotScale?: number;
  revealRadius?: number;
  softness?: number;
  reducedMotion?: boolean;
  className?: string;
  imgClassName?: string;
  sizes?: string;
}

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform vec2 u_imgSize;
  uniform float u_fitContain;
  uniform float u_cellSize;
  uniform float u_angle;
  uniform float u_dotScale;
  uniform float u_isDark;
  uniform vec3 u_inkColor;
  uniform vec3 u_paperColor;
  uniform float u_revealRadius;
  uniform float u_softness;
  uniform vec2 u_trail[8];
  uniform float u_trailStrength[8];
  uniform vec2 u_burstCenter;
  uniform float u_burstRadius;
  uniform float u_burstAlpha;

  vec2 computeMappedUV(vec2 uv) {
    float canvasAspect = u_res.x / max(1.0, u_res.y);
    float imgAspect = u_imgSize.x / max(1.0, u_imgSize.y);

    if (u_fitContain > 0.5) {
      // object-contain + object-bottom
      vec2 scale;
      vec2 offset;
      if (imgAspect > canvasAspect) {
        scale = vec2(1.0, canvasAspect / imgAspect);
        offset = vec2(0.0, 1.0 - scale.y);
      } else {
        scale = vec2(imgAspect / canvasAspect, 1.0);
        offset = vec2((1.0 - scale.x) * 0.5, 0.0);
      }
      return (uv - offset) / scale;
    } else {
      // object-cover centered
      vec2 scale = canvasAspect > imgAspect
        ? vec2(1.0, imgAspect / canvasAspect)
        : vec2(canvasAspect / imgAspect, 1.0);
      return (uv - 0.5) * scale + 0.5;
    }
  }

  void main() {
    vec2 mappedUV = computeMappedUV(v_uv);
    if (mappedUV.x < 0.0 || mappedUV.x > 1.0 || mappedUV.y < 0.0 || mappedUV.y > 1.0) {
      discard;
    }

    vec4 tex = texture2D(u_tex, mappedUV);
    if (tex.a < 0.02) {
      discard;
    }

    vec2 fragPx = v_uv * u_res;

    // Sample luminance at the rotated halftone cell center so every dot stays a crisp unbroken circle
    float s = sin(u_angle);
    float c = cos(u_angle);
    mat2 rot = mat2(c, -s, s, c);
    mat2 rotInv = mat2(c, s, -s, c);

    vec2 p = rot * fragPx;
    vec2 cellIdx = floor(p / u_cellSize);
    vec2 cellCenterRot = (cellIdx + 0.5) * u_cellSize;
    vec2 cellCenterPx = rotInv * cellCenterRot;
    vec2 cellUV = computeMappedUV(cellCenterPx / u_res);

    vec4 cellTex = tex;
    if (cellUV.x >= 0.0 && cellUV.x <= 1.0 && cellUV.y >= 0.0 && cellUV.y <= 1.0) {
      vec4 sampled = texture2D(u_tex, cellUV);
      if (sampled.a >= 0.15) {
        cellTex = sampled;
      }
    }

    float luma = dot(cellTex.rgb, vec3(0.299, 0.587, 0.114));

    // Boost slight print contrast so facial features read crisply in halftone
    float contrasted = clamp((luma - 0.5) * 1.2 + 0.5, 0.0, 1.0);

    // Compute smooth lingering cursor reveal mask across trail + click burst
    float reveal = 0.0;
    float edgeSoft = max(16.0, u_revealRadius * u_softness);

    for (int i = 0; i < 8; i++) {
      float strength = u_trailStrength[i];
      if (strength > 0.005) {
        float d = length(fragPx - u_trail[i]);
        float rad = u_revealRadius * (0.55 + 0.45 * strength);
        float m = (1.0 - smoothstep(rad - edgeSoft, rad, d)) * strength;
        reveal = max(reveal, m);
      }
    }

    if (u_burstAlpha > 0.005) {
      float bd = length(fragPx - u_burstCenter);
      float bm = (1.0 - smoothstep(u_burstRadius - 100.0, u_burstRadius, bd)) * u_burstAlpha;
      reveal = max(reveal, bm);
    }

    reveal = clamp(reveal, 0.0, 1.0);

    // In light mode: dark ink dots grow on darker regions (newsprint).
    // In dark mode: warm ivory dots grow on brighter regions (inverted screenprint).
    float toneValue = u_isDark > 0.5 ? contrasted : (1.0 - contrasted);

    // Subtle swell right at the transition edge as halftone dissolves into full-color photo
    float swellTone = clamp(toneValue + reveal * 0.32, 0.0, 1.0);

    // Crisp circular halftone dot inside the rotated cell
    vec2 localGrid = (fract(p / u_cellSize) - 0.5) * u_cellSize;
    float dist = length(localGrid);
    float maxR = u_cellSize * 0.54 * u_dotScale;
    float r = sqrt(clamp(swellTone, 0.0, 1.0)) * maxR;
    float aa = max(0.75, u_cellSize * 0.09);
    float dotMask = 1.0 - smoothstep(r - aa, r + aa, dist);

    // Stylized halftone color (crisp monochrome print with subtle paper tint inside cutout)
    vec3 halftoneCol = mix(u_paperColor, u_inkColor, dotMask);

    // Keep transparent areas between dots lightly open for authentic print depth over topography
    float halftoneAlpha = tex.a * mix(0.26, 1.0, dotMask);
    float revealMix = smoothstep(0.14, 0.86, reveal);
    float finalAlpha = mix(halftoneAlpha, tex.a, revealMix);
    vec3 finalColor = mix(halftoneCol, tex.rgb, revealMix);

    gl_FragColor = vec4(finalColor * finalAlpha, finalAlpha);
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Interactive React Bits-style Halftone Reveal powered by WebGL:
 * - Renders the portrait as a crisp 45° halftone print screen at rest (alpha-preserving for PNG cutouts!)
 * - Moving cursor across the portrait dissolves the halftone dots with a smooth lingering trail to reveal the full-color photo
 * - Clicking triggers a radial halftone reveal burst across the portrait
 */
export function HalftoneReveal({
  src,
  alt,
  theme = "dark",
  fit = "contain",
  cellSize = 6.5,
  angle = 45,
  dotScale = 1.08,
  revealRadius = 175,
  softness = 0.6,
  reducedMotion = false,
  className,
  imgClassName,
  sizes = "(max-width: 640px) 96vw, (max-width: 1024px) 820px, 980px",
}: HalftoneRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  // Live theme ref synced in effect (React 19 compiler safe) so toggling dark/light updates ink immediately
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (!src || reducedMotion) {
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, "u_tex");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uImgSize = gl.getUniformLocation(program, "u_imgSize");
    const uFitContain = gl.getUniformLocation(program, "u_fitContain");
    const uCellSize = gl.getUniformLocation(program, "u_cellSize");
    const uAngle = gl.getUniformLocation(program, "u_angle");
    const uDotScale = gl.getUniformLocation(program, "u_dotScale");
    const uIsDark = gl.getUniformLocation(program, "u_isDark");
    const uInkColor = gl.getUniformLocation(program, "u_inkColor");
    const uPaperColor = gl.getUniformLocation(program, "u_paperColor");
    const uRevealRadius = gl.getUniformLocation(program, "u_revealRadius");
    const uSoftness = gl.getUniformLocation(program, "u_softness");
    const uTrail = gl.getUniformLocation(program, "u_trail");
    const uTrailStrength = gl.getUniformLocation(program, "u_trailStrength");
    const uBurstCenter = gl.getUniformLocation(program, "u_burstCenter");
    const uBurstRadius = gl.getUniformLocation(program, "u_burstRadius");
    const uBurstAlpha = gl.getUniformLocation(program, "u_burstAlpha");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let cancelled = false;
    let isVisible = true;
    let rafId = 0;
    let imgW = 1;
    let imgH = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Smooth lingering cursor trail (8 slots)
    const TRAIL_LEN = 8;
    const trailX = new Float32Array(TRAIL_LEN);
    const trailY = new Float32Array(TRAIL_LEN);
    const trailS = new Float32Array(TRAIL_LEN);
    let pointerActive = false;
    let targetX = -9999;
    let targetY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let lastTrailDrop = 0;

    // Click burst wave state
    let burstX = 0;
    let burstY = 0;
    let burstRadius = 0;
    let burstAlpha = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left - revealRadius &&
        e.clientX <= rect.right + revealRadius &&
        e.clientY >= rect.top - revealRadius &&
        e.clientY <= rect.bottom + revealRadius;

      if (!inside) {
        pointerActive = false;
        return;
      }

      const lx = (e.clientX - rect.left) * dpr;
      const ly = (e.clientY - rect.top) * dpr;
      if (!pointerActive) {
        smoothX = lx;
        smoothY = ly;
      }
      pointerActive = true;
      targetX = lx;
      targetY = ly;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        burstX = (e.clientX - rect.left) * dpr;
        burstY = (e.clientY - rect.top) * dpr;
        burstRadius = 30 * dpr;
        burstAlpha = 1;
      }
    };

    const handlePointerLeaveWindow = () => {
      pointerActive = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("blur", handlePointerLeaveWindow);
    window.addEventListener("resize", resize, { passive: true });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resize)
        : null;
    ro?.observe(container);
    resize();

    let io: IntersectionObserver | null = null;
    const startRenderLoop = () => {
      let lastTime = performance.now();

      const tick = (now: number) => {
        if (cancelled) return;
        if (!isVisible) {
          rafId = 0;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        // Smooth cursor tracking
        if (pointerActive) {
          const lerp = 1 - Math.exp(-16 * dt);
          smoothX += (targetX - smoothX) * lerp;
          smoothY += (targetY - smoothY) * lerp;

          trailX[0] = smoothX;
          trailY[0] = smoothY;
          trailS[0] = Math.min(1, trailS[0] + dt * 7.5);

          if (now - lastTrailDrop > 38) {
            lastTrailDrop = now;
            for (let i = TRAIL_LEN - 1; i >= 1; i--) {
              trailX[i] = trailX[i - 1];
              trailY[i] = trailY[i - 1];
              trailS[i] = trailS[i - 1] * 0.92;
            }
          }
        }

        // Smooth lingering decay across all trail points
        for (let i = 0; i < TRAIL_LEN; i++) {
          if (!pointerActive || i > 0) {
            trailS[i] = Math.max(0, trailS[i] - dt * (i === 0 ? 1.35 : 1.15));
          }
        }

        // Expanding radial click burst
        if (burstAlpha > 0.004) {
          burstRadius += dt * 780 * dpr;
          burstAlpha = Math.max(0, burstAlpha - dt * 1.15);
        }

        const isDark = themeRef.current === "dark";
        const trailUniform = new Float32Array(TRAIL_LEN * 2);
        for (let i = 0; i < TRAIL_LEN; i++) {
          trailUniform[i * 2] = trailX[i];
          trailUniform[i * 2 + 1] = trailY[i];
        }

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform1i(uTex, 0);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uImgSize, imgW, imgH);
        gl.uniform1f(uFitContain, fit === "contain" ? 1.0 : 0.0);
        gl.uniform1f(uCellSize, cellSize * dpr);
        gl.uniform1f(uAngle, (angle * Math.PI) / 180);
        gl.uniform1f(uDotScale, dotScale);
        gl.uniform1f(uIsDark, isDark ? 1.0 : 0.0);

        if (isDark) {
          // Warm ivory dots on dark charcoal ground
          gl.uniform3f(uInkColor, 0.95, 0.93, 0.88);
          gl.uniform3f(uPaperColor, 0.06, 0.055, 0.05);
        } else {
          // Deep charcoal ink dots on warm off-white paper
          gl.uniform3f(uInkColor, 0.09, 0.085, 0.075);
          gl.uniform3f(uPaperColor, 0.96, 0.95, 0.92);
        }

        gl.uniform1f(uRevealRadius, revealRadius * dpr);
        gl.uniform1f(uSoftness, softness);
        gl.uniform2fv(uTrail, trailUniform);
        gl.uniform1fv(uTrailStrength, trailS);
        gl.uniform2f(uBurstCenter, burstX, burstY);
        gl.uniform1f(uBurstRadius, burstRadius);
        gl.uniform1f(uBurstAlpha, burstAlpha);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        rafId = window.requestAnimationFrame(tick);
      };

      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          (entries) => {
            const nextVisible = Boolean(entries[0]?.isIntersecting);
            if (nextVisible === isVisible) return;
            isVisible = nextVisible;
            if (isVisible && !cancelled && !rafId) {
              lastTime = performance.now();
              rafId = window.requestAnimationFrame(tick);
            }
          },
          { rootMargin: "120px" }
        );
        io.observe(container);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const loadTexture = (url: string, allowProxyRetry: boolean) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        try {
          imgW = img.naturalWidth || 1;
          imgH = img.naturalHeight || 1;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            img
          );
          setWebglReady(true);
          startRenderLoop();
        } catch {
          if (allowProxyRetry && url.startsWith("http")) {
            loadTexture(
              `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=85`,
              false
            );
          } else {
            setWebglReady(false);
          }
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        if (allowProxyRetry && url.startsWith("http")) {
          loadTexture(
            `/_next/image?url=${encodeURIComponent(url)}&w=1200&q=85`,
            false
          );
        } else {
          setWebglReady(false);
        }
      };
      img.src = url;
    };

    loadTexture(src, true);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("blur", handlePointerLeaveWindow);
      window.removeEventListener("resize", resize);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [src, fit, cellSize, angle, dotScale, revealRadius, softness, reducedMotion]);

  const showWebgl = Boolean(src && !reducedMotion && webglReady);

  return (
    <div ref={containerRef} className={cn("relative w-full h-full", className)}>
      {/* Fallback / SSR Portrait (hidden once live WebGL halftone canvas takes over) */}
      <Image
        src={src}
        alt={alt}
        fill
        priority
        fetchPriority="high"
        sizes={sizes}
        className={cn(
          "object-contain object-bottom transition-opacity duration-300",
          showWebgl ? "opacity-0" : "opacity-100",
          imgClassName
        )}
      />

      {/* Interactive WebGL React Bits Halftone Reveal Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300",
          showWebgl ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
}
