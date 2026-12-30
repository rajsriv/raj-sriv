import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface FlutedGlassRefractionProps {
  scrollProgress: number;
  pointerRef: { current: { x: number; y: number } };
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Full-bleed monochrome fluted (reeded) vertical glass refraction background.
 * Pure white, brushed silver, graphite, charcoal, and obsidian black tones —
 * refracting a sweeping stepped light wave across vertical optical glass ribs.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform vec2 uResolution;

  // Sweeping S-curve crest positioned to frame hero text calmly on the left
  // while sweeping dramatically upward toward the right half of the viewport
  float ribbonCurve(float x, float t, float scrollOffset) {
    float archCenter = 0.56 + sin(t * 0.36) * 0.022 + uPointer.x * 0.045;
    float rise = smoothstep(archCenter - 0.18, archCenter + 0.15, x);
    float tailRight = -0.09 * smoothstep(0.76, 1.05, x);
    float sway = 0.026 * sin(x * 5.2 - t * 0.52) + 0.014 * cos(x * 2.9 + t * 0.32);
    return 0.24 + rise * 0.50 + tailRight + sway + scrollOffset * 0.09 + uPointer.y * 0.04;
  }

  float bandSample(vec2 p, float t, float scrollOffset, float bandSharpness, float smearDecay) {
    float cY = ribbonCurve(p.x, t, scrollOffset);
    float dy = p.y - cY;

    float above = exp(-max(dy, 0.0) * bandSharpness);
    float below = exp(-max(-dy, 0.0) * smearDecay);

    float profile = dy >= 0.0 ? above : below;

    // Subtle focal swell near the steep rising elbow
    float elbowFocus = 0.52 + 0.68 * exp(-pow((p.x - 0.58 - uPointer.x * 0.03) * 3.8, 2.0));
    return profile * elbowFocus;
  }

  void main() {
    vec2 uv = vUv;

    // Responsive flute count so glass slats keep refined architectural proportions
    float ribWidthPx = 46.0;
    float numRibs = clamp(floor(uResolution.x / ribWidthPx), 12.0, 40.0);

    float scaledX = uv.x * numRibs;
    float ribIdx = floor(scaledX);
    float localX = fract(scaledX); // 0..1 across each vertical glass cylinder

    float ribCenter = (ribIdx + 0.5) / numRibs;

    // Cylindrical optical refraction inside each flute
    float lensCurve = (localX - 0.5) * 2.0; // -1..1
    float refractOffsetX = -pow(abs(lensCurve), 1.32) * sign(lensCurve) * (0.55 / numRibs);
    float ribTiltY = (localX - 0.22) * 0.068;

    float sampleBaseX = mix(ribCenter, uv.x, 0.24)
                      + refractOffsetX
                      + sin(ribIdx * 0.62 + uTime * 0.28) * 0.006;

    // Layered tonal offsets simulating multi-depth monochrome refraction through thick glass
    float depthShift = 0.038 + 0.012 * (1.0 - localX);
    float dispX = 0.01 * lensCurve;

    vec2 pCrest = vec2(sampleBaseX - dispX * 0.7, uv.y - depthShift * 1.15 - ribTiltY * 0.85);
    vec2 pCore  = vec2(sampleBaseX + dispX * 0.2, uv.y + depthShift * 0.15 - ribTiltY);
    vec2 pDeep  = vec2(sampleBaseX + dispX * 0.9, uv.y + depthShift * 0.95 - ribTiltY * 1.2);

    float iCrest = bandSample(pCrest, uTime, uScroll, 22.0, 5.8);
    float iCore  = bandSample(pCore,  uTime, uScroll, 13.0, 3.0);
    float iDeep  = bandSample(pDeep,  uTime, uScroll, 11.0, 2.3);

    // Pure monochrome daylight palette: porcelain white, brushed silver, graphite, charcoal
    vec3 colWhite    = vec3(0.99, 0.995, 1.0);
    vec3 colPearl    = vec3(0.84, 0.855, 0.88);
    vec3 colSilver   = vec3(0.62, 0.64, 0.68);
    vec3 colGraphite = vec3(0.24, 0.255, 0.285);
    vec3 colInk      = vec3(0.08, 0.088, 0.105);

    // Stronger sculptural weight on the right/center so hero copy on the left stays effortless to read
    float spatialWeight = 0.34 + 0.82 * smoothstep(0.08, 0.78, ribCenter);

    // Combine optical shadow density (0 = bright alabaster glass, 1 = deep graphite refraction)
    float density = 0.0;
    density += iDeep  * 0.56;
    density += iCore  * (0.48 + 0.42 * spatialWeight);
    density += iCrest * (0.28 + 0.40 * spatialWeight);

    // Cylindrical glass shading across each vertical rib
    float fluteShade = 0.64 + 0.56 * smoothstep(0.0, 0.68, 1.0 - localX);
    density *= fluteShade;

    // Color ramp from porcelain highlight through silver & graphite down to crisp charcoal
    vec3 col = mix(colPearl, colSilver, smoothstep(0.05, 0.38, density));
    col = mix(col, colGraphite, smoothstep(0.32, 0.72, density));
    col = mix(col, colInk, smoothstep(0.65, 1.18, density));

    // Crisp bright white specular seam along the left edge of each illuminated glass rib
    float ridgeMask = smoothstep(0.0, 0.032, localX) * (1.0 - smoothstep(0.032, 0.16, localX));
    float ridgeStrength = smoothstep(0.04, 0.45, density);
    col = mix(col, colWhite, ridgeMask * ridgeStrength * 0.72);

    // Inner caustic silver sheen inside each vertical cylinder
    float innerSheen = exp(-pow((localX - 0.18) * 9.5, 2.0));
    col = mix(col, colWhite, innerSheen * ridgeStrength * 0.32);

    // Faint continuous architectural flute lines in quiet alabaster zones
    float faintRib = smoothstep(0.0, 0.018, localX) * (1.0 - smoothstep(0.018, 0.055, localX));
    float ribAlpha = faintRib * 0.065;

    // Crisp stepped sawtooth shadow/highlight along the upper wave peak inside each rib
    float stepY = ribbonCurve(ribCenter, uTime, uScroll);
    float crestCut = exp(-pow((uv.y - (stepY + 0.048 - ribTiltY)) * 34.0, 2.0));
    float crestFadeX = smoothstep(0.18, 0.48, ribCenter) * (1.0 - smoothstep(0.86, 1.02, ribCenter));
    col = mix(col, colInk, crestCut * crestFadeX * (0.28 + 0.25 * (1.0 - localX)));
    density += crestCut * crestFadeX * 0.32;

    // Subtle filmic grain variation across the frosted glass surface
    float micro = 0.97 + 0.03 * sin(localX * 44.0 + uv.y * 9.0);
    col *= micro;

    // Soft top, bottom, and left fade so hero blends seamlessly into #F7F8FA
    float maskY = smoothstep(0.0, 0.15, uv.y) * (1.0 - smoothstep(0.86, 1.0, uv.y));
    float maskX = smoothstep(0.0, 0.08, uv.x) * (1.0 - smoothstep(0.95, 1.0, uv.x));
    float readScrim = 0.56 + 0.44 * smoothstep(0.06, 0.58, uv.x);

    float alpha = clamp((1.0 - exp(-density * 0.92)) * 0.72 + ribAlpha, 0.0, 0.78);
    alpha *= maskY * maskX * readScrim;

    gl_FragColor = vec4(col, alpha);
  }
`;

export function FlutedGlassRefraction({
  scrollProgress,
  pointerRef,
}: FlutedGlassRefractionProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(scrollProgress);
  const [fallback, setFallback] = useState(false);

  scrollRef.current = scrollProgress;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(1, mount.clientWidth || window.innerWidth);
    const height = Math.max(1, mount.clientHeight || window.innerHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const handleResize = () => {
      if (!mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    let inView = true;
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    viewObserver.observe(mount);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let smoothX = 0;
    let smoothY = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (inView || elapsed === 0) {
        if (!prefersReduced) {
          elapsed += delta;
        }
        const ptr = pointerRef.current;
        smoothX = THREE.MathUtils.damp(smoothX, ptr.x, 3.4, delta);
        smoothY = THREE.MathUtils.damp(smoothY, ptr.y, 3.4, delta);

        uniforms.uTime.value = elapsed;
        uniforms.uPointer.value.set(smoothX, smoothY);
        uniforms.uScroll.value = scrollRef.current;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef]);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'repeating-linear-gradient(90deg, rgba(15,23,42,0.06) 0px, rgba(15,23,42,0.01) 14px, transparent 42px), radial-gradient(ellipse 65% 50% at 62% 52%, rgba(30,35,48,0.18), rgba(140,148,162,0.1) 48%, transparent 80%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full select-none"
    />
  );
}
