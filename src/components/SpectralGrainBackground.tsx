import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Grainy dark chiaroscuro spectral gradient shader inspired by fine-art noisy
 * dark editorial light-folds: deep matte obsidian center, softly blurred curved
 * spectral arcs emerging from opposite edges, and authentic analog film grain.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;

  // High-frequency hash for crisp organic film grain (zero repeating banding)
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Smooth curve distance helper creating chiaroscuro light folds
  float foldGlow(vec2 uv, vec2 origin, float radius, float width, float soft) {
    float d = length(uv - origin);
    float ring = abs(d - radius);
    return exp(-pow(ring / width, soft));
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    float t = uTime * 0.16;

    // Crisp porcelain light matte base matching #F7F8FA
    vec3 base = vec3(0.968, 0.972, 0.98);

    // Sweeping warm amber-terracotta/sage fold from lower-left (light spectral board aesthetic)
    vec2 o1 = vec2(-0.52 * aspect + sin(t * 0.7) * 0.05, -0.58 + cos(t * 0.55) * 0.04);
    float d1 = length(p - o1);
    float fold1 = smoothstep(1.08, 0.28, d1) * (0.45 + 0.55 * smoothstep(0.14, 0.72, d1));
    float ridge1 = foldGlow(p, o1, 0.54 + sin(t * 0.6) * 0.03, 0.25, 1.9);

    // Sweeping cool cobalt/sky/rose fold from upper-right
    vec2 o2 = vec2(0.56 * aspect + cos(t * 0.62) * 0.06, 0.52 + sin(t * 0.48) * 0.05);
    float fold2 = smoothstep(1.12, 0.24, length(p - o2));
    float ridge2 = foldGlow(p, o2, 0.62 + cos(t * 0.52) * 0.03, 0.27, 1.8);

    // Subtle soft spectral ribbon curving across lower-right
    vec2 o3 = vec2(0.42 * aspect + sin(t * 0.4) * 0.05, -0.44 + cos(t * 0.45) * 0.03);
    float ridge3 = foldGlow(p, o3, 0.42, 0.24, 2.0);

    // Curated luminous daylight spectral washes
    vec3 apricot  = vec3(0.96, 0.74, 0.56);
    vec3 softSage = vec3(0.80, 0.86, 0.81);
    vec3 skyWash  = vec3(0.68, 0.82, 0.98);
    vec3 periwink = vec3(0.75, 0.72, 0.96);
    vec3 blush    = vec3(0.95, 0.78, 0.86);

    vec3 col = base;

    // Blend sweeping warm left spectral fold
    vec3 warmTone = mix(softSage, apricot, smoothstep(-0.18, 0.38, -p.y + 0.15));
    col = mix(col, warmTone, clamp(fold1 * 0.48 + ridge1 * 0.24, 0.0, 0.62));

    // Blend sweeping cool sky/periwinkle/rose right spectral fold
    vec3 coolTone = mix(skyWash, periwink, smoothstep(-0.12, 0.45, p.x * 0.42 - p.y * 0.25));
    col = mix(col, coolTone, clamp(fold2 * 0.46, 0.0, 0.54));
    col = mix(col, mix(skyWash, blush, smoothstep(-0.08, 0.42, p.x * 0.45 - p.y * 0.35)), clamp(ridge2 * 0.28, 0.0, 0.42));
    col = mix(col, mix(periwink, blush, 0.48), clamp(ridge3 * 0.22, 0.0, 0.32));

    // Soft bright central valley so About text & portrait slot remain effortlessly crisp
    float centerCalm = smoothstep(0.16, 0.88, length(vec2(p.x * 0.82, p.y * 1.15)));
    col = mix(base, col, 0.42 + 0.58 * centerCalm);

    // Soft vertical fade to blend seamlessly into adjacent #F7F8FA sections
    float edgeY = smoothstep(0.0, 0.18, uv.y) * (1.0 - smoothstep(0.84, 1.0, uv.y));
    col = mix(base, col, edgeY);

    // Fine-art analog paper/film grain
    vec2 grainCoord = floor(gl_FragCoord.xy);
    float g1 = hash12(grainCoord + vec2(fract(uTime * 0.8) * 97.0, fract(uTime * 0.53) * 131.0));
    float g2 = hash12(grainCoord * 0.5 + vec2(17.3, 41.9));
    float grain = (g1 * 0.65 + g2 * 0.35 - 0.5);

    col += grain * 0.048;

    col = clamp(col, 0.0, 1.0);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SpectralGrainBackground() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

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
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor('#F7F8FA', 1);

    const width = Math.max(1, mount.clientWidth || window.innerWidth);
    const height = Math.max(1, mount.clientHeight || 720);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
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
            frameId = window.setTimeout(cb, 110);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 110);
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (inView || elapsed === 0) {
        if (!prefersReduced) {
          elapsed += delta;
        }
        uniforms.uTime.value = elapsed;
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
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 10% 90%, rgba(245,189,143,0.42) 0%, rgba(204,219,207,0.22) 42%, transparent 74%), radial-gradient(65% 58% at 92% 10%, rgba(173,209,250,0.45) 0%, rgba(242,199,219,0.24) 44%, transparent 78%), #F7F8FA',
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
