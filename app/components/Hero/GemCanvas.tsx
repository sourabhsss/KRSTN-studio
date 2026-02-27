'use client';

import { useEffect, useRef } from 'react';
import React from 'react';
import * as THREE from 'three';

interface GemCanvasProps {
  isExploding?: boolean;
  isExplodingRef?: React.MutableRefObject<boolean>;
  holdProgressRef?: React.MutableRefObject<number>;
}

const ChromaticAberrationShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    amount: { value: 0.002 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float amount;
    varying vec2 vUv;

    void main() {
      float offset = amount;
      vec4 cr = texture2D(tDiffuse, vec2(vUv.x + offset, vUv.y));
      vec4 cg = texture2D(tDiffuse, vUv);
      vec4 cb = texture2D(tDiffuse, vec2(vUv.x - offset, vUv.y));
      gl_FragColor = vec4(cr.r, cg.g, cb.b, cg.a);
    }
  `,
};

export default function GemCanvas({ isExploding, isExplodingRef, holdProgressRef }: GemCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const gemRef = useRef<THREE.Mesh | null>(null);
  const glowRef = useRef<THREE.Mesh | null>(null);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const targetRotRef = useRef({ x: 0, y: 0 });
  const currentRotRef = useRef({ x: 0, y: 0 });
  const aberrationRef = useRef({ current: 0.002, target: 0.002 });
  const composerRef = useRef<{
    render: () => void;
    aberrationPass: { uniforms: { amount: { value: number } } };
  } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const mount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.z = 4.5;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Post-processing via render targets
    const rtParams = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    };
    const renderTarget = new THREE.WebGLRenderTarget(mount.clientWidth, mount.clientHeight, rtParams);

    // Post-process scene & camera
    const postScene = new THREE.Scene();
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const postMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: renderTarget.texture },
        amount: { value: 0.002 },
      },
      vertexShader: ChromaticAberrationShader.vertexShader,
      fragmentShader: ChromaticAberrationShader.fragmentShader,
      transparent: true,
    });

    const postGeom = new THREE.PlaneGeometry(2, 2);
    postScene.add(new THREE.Mesh(postGeom, postMaterial));

    composerRef.current = {
      render: () => {
        // Render scene to texture
        renderer.setRenderTarget(renderTarget);
        renderer.render(scene, camera);
        // Render texture with shader to screen
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCamera);
      },
      aberrationPass: postMaterial as unknown as { uniforms: { amount: { value: number } } },
    };

    // Gem geometry - low-poly icosahedron
    const gemGeo = new THREE.IcosahedronGeometry(1.1, 1);
    const gemMat = new THREE.MeshPhongMaterial({
      color: 0x1a1a2e,
      specular: 0x8888ff,
      shininess: 120,
      flatShading: true,
      wireframe: false,
      transparent: true,
      opacity: 0.95,
    });
    const gem = new THREE.Mesh(gemGeo, gemMat);
    scene.add(gem);
    gemRef.current = gem;

    // Inner gem (slightly smaller, different material for depth)
    const innerGeo = new THREE.IcosahedronGeometry(0.75, 1);
    const innerMat = new THREE.MeshPhongMaterial({
      color: 0x0a0a1a,
      specular: 0x4466ff,
      shininess: 200,
      flatShading: true,
      transparent: true,
      opacity: 0.7,
    });
    const innerGem = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerGem);

    // Glow sphere
    const glowGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x2244aa,
      transparent: true,
      opacity: 0.06,
      side: THREE.BackSide,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glow);
    glowRef.current = glow;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x8899ff, 2.5);
    dirLight1.position.set(2, 3, 2);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xff2244, 0.8);
    dirLight2.position.set(-3, -1, -1);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x4466ff, 1.5, 10);
    pointLight.position.set(0, 0, 3);
    scene.add(pointLight);

    // Store original gem positions for explosion
    const originalPositions = new Float32Array(gem.geometry.attributes.position.array);
    const explodeStartedRef = { current: false };

    // Reset handler — restores gem when hero comes back into view
    const onGemReset = () => {
      explodeStartedRef.current = false;
      if (isExplodingRef) isExplodingRef.current = false;
      gem.position.set(0, 0, 0);
      innerGem.position.set(0, 0, 0);
      const posAttr = gem.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        posAttr.setXYZ(i, originalPositions[i * 3], originalPositions[i * 3 + 1], originalPositions[i * 3 + 2]);
      }
      posAttr.needsUpdate = true;
      (gem.material as THREE.MeshPhongMaterial).opacity = 0.95;
    };
    window.addEventListener('gem:reset', onGemReset);

    // Mouse tracking
    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseRef.current = { x: nx, y: ny };
      targetRotRef.current.y = nx * 0.6;
      targetRotRef.current.x = ny * 0.3;
      // Increase chromatic aberration on fast movement
      const speed = Math.abs(nx) + Math.abs(ny);
      aberrationRef.current.target = 0.002 + speed * 0.008;
    };
    window.addEventListener('mousemove', onMouseMove);

    // Animation loop
    let time = 0;
    const animate = () => {
      time += 0.008;
      rafRef.current = requestAnimationFrame(animate);

      // Lerp rotation
      currentRotRef.current.x += (targetRotRef.current.x - currentRotRef.current.x) * 0.04;
      currentRotRef.current.y += (targetRotRef.current.y - currentRotRef.current.y) * 0.04;

      if (gem) {
        gem.rotation.y = time * 0.3 + currentRotRef.current.y;
        gem.rotation.x = currentRotRef.current.x * 0.5 + Math.sin(time * 0.5) * 0.1;
      }
      if (innerGem) {
        innerGem.rotation.y = -time * 0.2 + currentRotRef.current.y * 0.8;
        innerGem.rotation.x = currentRotRef.current.x * 0.3;
      }

      // ── Vibration effect ──────────────────────────────────────────────────
      const holdP = (holdProgressRef?.current ?? 0) / 100; // 0 → 1
      if (holdP > 0 && !explodeStartedRef.current) {
        // Amplitude ramps from 0 → 0.14 units
        const amplitude = holdP * 0.14;
        // Frequency ramps from 50 → 260 (in time-units), ≈ 4 → 20 shakes/s
        const freq = 50 + holdP * 210;
        // Two slightly different axes + phase for organic motion
        const shakeX = amplitude * Math.sin(time * freq);
        const shakeY = amplitude * Math.sin(time * freq * 0.79 + 1.85);
        // Rotational jitter on top
        const jitterRot = holdP * 0.08 * Math.sin(time * freq * 1.2);

        gem.position.set(shakeX, shakeY, 0);
        gem.rotation.z = jitterRot;
        innerGem.position.set(-shakeX * 0.6, -shakeY * 0.6, 0);

        // Boost chromatic aberration with progress
        const aberBoost = holdP * 0.022;
        if (aberrationRef.current.target < 0.002 + aberBoost) {
          aberrationRef.current.target = 0.002 + aberBoost;
        }
      } else if (!explodeStartedRef.current) {
        // Smoothly return to center when not holding
        gem.position.x *= 0.85;
        gem.position.y *= 0.85;
        gem.rotation.z *= 0.85;
        innerGem.position.x *= 0.85;
        innerGem.position.y *= 0.85;
      }
      // ─────────────────────────────────────────────────────────────────────

      // Lerp chromatic aberration
      aberrationRef.current.current += (aberrationRef.current.target - aberrationRef.current.current) * 0.05;
      aberrationRef.current.target *= 0.95; // Decay back to base
      if (aberrationRef.current.target < 0.002) aberrationRef.current.target = 0.002;

      if (composerRef.current) {
        (composerRef.current.aberrationPass as unknown as THREE.ShaderMaterial).uniforms.amount.value =
          aberrationRef.current.current;
        composerRef.current.render();
      }

      // Glow pulse — boosted during hold
      if (glow) {
        const glowBoost = holdP * 0.18;
        glowMat.opacity = 0.06 + glowBoost + Math.sin(time * (1.5 + holdP * 4)) * (0.02 + holdP * 0.04);
      }

      // Check ref-based exploding flag (avoids stale closure)
      if (isExplodingRef?.current && !explodeStartedRef.current) {
        explodeStartedRef.current = true;
        // Snap gem back to centre before exploding outward
        gem.position.set(0, 0, 0);
        gem.rotation.z = 0;
        innerGem.position.set(0, 0, 0);
        let explodeProgress = 0;
        const doExplode = () => {
          explodeProgress += 0.018;
          if (explodeProgress > 1) return;
          const posAttr = gem.geometry.attributes.position;
          for (let i = 0; i < posAttr.count; i++) {
            const ox = originalPositions[i * 3];
            const oy = originalPositions[i * 3 + 1];
            const oz = originalPositions[i * 3 + 2];
            const f = 1 + explodeProgress * 2;
            posAttr.setXYZ(i, ox * f, oy * f, oz * f);
          }
          posAttr.needsUpdate = true;
          (gem.material as THREE.MeshPhongMaterial).opacity = Math.max(0, 0.95 - explodeProgress * 1.2);
          requestAnimationFrame(doExplode);
        };
        doExplode();
      }
    };
    animate();

    // Resize
    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderTarget.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('gem:reset', onGemReset);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Explosion is now handled inside the animation loop via isExplodingRef

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
    />
  );
}
