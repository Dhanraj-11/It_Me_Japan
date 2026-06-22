"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function AnimationLanding() {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [hideLanding, setHideLanding] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;

    let renderer = null;
    let scene = null;
    let camera = null;
    let frameId = null;

    let resizeHandler = null;

    let planetGroup = null;
    let planet = null;
    let clouds = null;
    let moonPivot = null;
    let stars = null;
    let orbitRing1 = null;
    let orbitRing2 = null;
    let orbitRing3 = null;
    let sunGlow = null;
    let sunGroup = null;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    // ---------------------------
    // cinematic intro controls
    // ---------------------------
    let introFinished = false;
    let introStart = 0;

    // during intro we start from upper universe view
    let currentZoom = 28;
    let targetZoom = 28;

    // scene starts tilted toward upper-right universe
    let rotX = -0.18;
    let rotY = -0.75;

    const createRenderer = () => {
      try {
        const testCanvas = document.createElement("canvas");
        const testGl =
          testCanvas.getContext("webgl2", { alpha: true, antialias: true }) ||
          testCanvas.getContext("webgl", { alpha: true, antialias: true }) ||
          testCanvas.getContext("experimental-webgl");

        if (!testGl) return null;

        const r = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: false,
        });

        r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        r.setClearColor(0x000000, 0);
        r.outputColorSpace = THREE.SRGBColorSpace;

        return r;
      } catch (err) {
        return null;
      }
    };

    renderer = createRenderer();

    if (!renderer) {
      setFallback(true);
      return;
    }

    try {
      scene = new THREE.Scene();

      camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000);
      camera.position.set(0, 0.4, currentZoom);

      container.appendChild(renderer.domElement);

      // =========================================================
      // LIGHTS
      // =========================================================
      scene.add(new THREE.AmbientLight(0xffffff, 0.95));

      const sunLight = new THREE.PointLight(0xffddaa, 3.2, 3000);
      sunLight.position.set(15, 7, 10);
      scene.add(sunLight);

      const blueLight = new THREE.PointLight(0x4da6ff, 1.2, 2000);
      blueLight.position.set(-10, -4, 8);
      scene.add(blueLight);

      const rimLight = new THREE.PointLight(0x7cc8ff, 0.9, 1800);
      rimLight.position.set(-8, 5, -8);
      scene.add(rimLight);

      // =========================================================
      // SUN GLOW (TOP RIGHT)
      // =========================================================
      sunGroup = new THREE.Group();
      sunGroup.position.set(11, 7.5, -6);
      scene.add(sunGroup);

      const sunCore = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 32, 32),
        new THREE.MeshBasicMaterial({
          color: 0xffc85a,
          transparent: true,
          opacity: 0.95,
        })
      );
      sunGroup.add(sunCore);

      sunGlow = new THREE.Mesh(
        new THREE.SphereGeometry(2.3, 32, 32),
        new THREE.MeshBasicMaterial({
          color: 0xffb347,
          transparent: true,
          opacity: 0.18,
        })
      );
      sunGroup.add(sunGlow);

      const sunGlowOuter = new THREE.Mesh(
        new THREE.SphereGeometry(3.5, 32, 32),
        new THREE.MeshBasicMaterial({
          color: 0xff8a33,
          transparent: true,
          opacity: 0.08,
        })
      );
      sunGroup.add(sunGlowOuter);

      // =========================================================
      // PLANET GROUP
      // place planet initially in upper-right area like your screenshot
      // =========================================================
      planetGroup = new THREE.Group();
      planetGroup.position.set(6.2, 3.3, -2.5);
      scene.add(planetGroup);

      // ---------------- PLANET ----------------
      const planetGeometry = new THREE.SphereGeometry(2.3, 96, 96);
      const planetMaterial = new THREE.MeshPhongMaterial({
        color: 0x0f3d91,
        shininess: 22,
        specular: 0x4da6ff,
        emissive: 0x071a45,
        emissiveIntensity: 0.28,
      });

      planet = new THREE.Mesh(planetGeometry, planetMaterial);
      planetGroup.add(planet);

      // ---------------- LAND TEXTURE ----------------
      const landCanvas = document.createElement("canvas");
      landCanvas.width = 2048;
      landCanvas.height = 1024;
      const landCtx = landCanvas.getContext("2d");

      if (landCtx) {
        landCtx.clearRect(0, 0, landCanvas.width, landCanvas.height);

        const drawBlob = (x, y, rx, ry, rot = 0, color = "#5bd08a") => {
          landCtx.save();
          landCtx.translate(x, y);
          landCtx.rotate(rot);
          landCtx.fillStyle = color;
          landCtx.beginPath();
          landCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          landCtx.fill();
          landCtx.restore();
        };

        drawBlob(330, 260, 180, 90, -0.25);
        drawBlob(420, 420, 90, 110, 0.1);
        drawBlob(520, 650, 70, 150, 0.18);
        drawBlob(980, 260, 110, 70, 0.1);
        drawBlob(1080, 470, 150, 220, 0.12);
        drawBlob(1450, 300, 280, 110, 0.06);
        drawBlob(1600, 760, 120, 70, 0.12);
        drawBlob(1605, 330, 18, 28, -0.4, "#7ce59a");
        drawBlob(1635, 360, 12, 20, -0.2, "#7ce59a");

        const landTexture = new THREE.CanvasTexture(landCanvas);
        landTexture.colorSpace = THREE.SRGBColorSpace;

        const landMesh = new THREE.Mesh(
          new THREE.SphereGeometry(2.315, 96, 96),
          new THREE.MeshPhongMaterial({
            map: landTexture,
            transparent: true,
            depthWrite: false,
          })
        );

        planet.add(landMesh);
      }

      // ---------------- CITY LIGHTS ----------------
      const cityCanvas = document.createElement("canvas");
      cityCanvas.width = 2048;
      cityCanvas.height = 1024;
      const cityCtx = cityCanvas.getContext("2d");

      if (cityCtx) {
        cityCtx.clearRect(0, 0, cityCanvas.width, cityCanvas.height);

        for (let i = 0; i < 1400; i++) {
          const x = Math.random() * cityCanvas.width;
          const y = Math.random() * cityCanvas.height;
          const r = Math.random() * 1.8 + 0.4;

          cityCtx.beginPath();
          cityCtx.fillStyle =
            Math.random() > 0.5
              ? "rgba(255,190,90,0.9)"
              : "rgba(255,120,40,0.7)";
          cityCtx.arc(x, y, r, 0, Math.PI * 2);
          cityCtx.fill();
        }

        const cityTexture = new THREE.CanvasTexture(cityCanvas);
        cityTexture.colorSpace = THREE.SRGBColorSpace;

        const cityMesh = new THREE.Mesh(
          new THREE.SphereGeometry(2.322, 96, 96),
          new THREE.MeshBasicMaterial({
            map: cityTexture,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );

        planet.add(cityMesh);
      }

      // ---------------- CLOUDS ----------------
      const cloudCanvas = document.createElement("canvas");
      cloudCanvas.width = 2048;
      cloudCanvas.height = 1024;
      const cloudCtx = cloudCanvas.getContext("2d");

      if (cloudCtx) {
        for (let i = 0; i < 260; i++) {
          cloudCtx.save();
          cloudCtx.globalAlpha = 0.04 + Math.random() * 0.08;
          cloudCtx.fillStyle = "#ffffff";
          cloudCtx.translate(
            Math.random() * cloudCanvas.width,
            Math.random() * cloudCanvas.height
          );
          cloudCtx.rotate(Math.random() * Math.PI);
          cloudCtx.beginPath();
          cloudCtx.ellipse(
            0,
            0,
            30 + Math.random() * 80,
            10 + Math.random() * 28,
            0,
            0,
            Math.PI * 2
          );
          cloudCtx.fill();
          cloudCtx.restore();
        }

        const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
        cloudTexture.colorSpace = THREE.SRGBColorSpace;

        clouds = new THREE.Mesh(
          new THREE.SphereGeometry(2.39, 96, 96),
          new THREE.MeshPhongMaterial({
            map: cloudTexture,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          })
        );

        planet.add(clouds);
      }

      // ---------------- ATMOSPHERE ----------------
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(2.55, 96, 96),
        new THREE.MeshBasicMaterial({
          color: 0x66c2ff,
          transparent: true,
          opacity: 0.16,
          side: THREE.BackSide,
        })
      );
      planet.add(atmosphere);

      // =========================================================
      // ORBIT RINGS
      // =========================================================
      orbitRing1 = new THREE.Mesh(
        new THREE.TorusGeometry(3.2, 0.015, 16, 240),
        new THREE.MeshBasicMaterial({
          color: 0x8fd3ff,
          transparent: true,
          opacity: 0.55,
        })
      );
      orbitRing1.rotation.x = Math.PI / 2.55;
      orbitRing1.rotation.y = 0.25;
      planetGroup.add(orbitRing1);

      orbitRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(4.3, 0.018, 16, 260),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.22,
        })
      );
      orbitRing2.rotation.x = Math.PI / 2.85;
      orbitRing2.rotation.z = 0.45;
      planetGroup.add(orbitRing2);

      orbitRing3 = new THREE.Mesh(
        new THREE.TorusGeometry(5.2, 0.012, 16, 280),
        new THREE.MeshBasicMaterial({
          color: 0x5ea9ff,
          transparent: true,
          opacity: 0.16,
        })
      );
      orbitRing3.rotation.x = Math.PI / 2.3;
      orbitRing3.rotation.z = -0.28;
      planetGroup.add(orbitRing3);

      // =========================================================
      // MOON ORBIT
      // =========================================================
      moonPivot = new THREE.Group();
      planetGroup.add(moonPivot);

      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 48, 48),
        new THREE.MeshPhongMaterial({
          color: 0xe6e7eb,
          shininess: 6,
          specular: 0x666666,
        })
      );
      moon.position.set(-4.3, -0.9, 0.8);
      moonPivot.add(moon);

      const moonGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.56, 32, 32),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.08,
        })
      );
      moon.add(moonGlow);

      // =========================================================
      // STARS
      // =========================================================
      const starGeometry = new THREE.BufferGeometry();
      const starCount = 4200;
      const positions = new Float32Array(starCount * 3);

      for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 160;
        positions[i3 + 1] = (Math.random() - 0.5) * 90;
        positions[i3 + 2] = (Math.random() - 0.5) * 120;
      }

      starGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );

      const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.11,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
      });

      stars = new THREE.Points(starGeometry, starMaterial);
      scene.add(stars);

      // =========================================================
      // RESIZE
      // =========================================================
      const applySize = () => {
        if (!container || !renderer || !camera) return;

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        if (!width || !height) return;

        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };

      resizeHandler = () => applySize();
      applySize();
      window.addEventListener("resize", resizeHandler);

      // =========================================================
      // INTERACTION
      // disable interaction during intro
      // =========================================================
      const onPointerDown = (e) => {
        if (!introFinished) return;
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      };

      const onPointerMove = (e) => {
        if (!introFinished || !dragging) return;

        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;

        lastX = e.clientX;
        lastY = e.clientY;

        rotY += dx * 0.0055;
        rotX += dy * 0.0035;
        rotX = Math.max(-0.6, Math.min(0.6, rotX));
      };

      const onPointerUp = () => {
        dragging = false;
      };

      const onWheel = (e) => {
        if (!introFinished) return;
        e.preventDefault();
        targetZoom += e.deltaY * 0.004;
        targetZoom = Math.max(8.5, Math.min(14, targetZoom));
      };

      container.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      container.addEventListener("wheel", onWheel, { passive: false });

      // =========================================================
      // ANIMATION LOOP
      // =========================================================
      const clock = new THREE.Clock();
      introStart = performance.now();

      const animate = () => {
        frameId = requestAnimationFrame(animate);

        const t = clock.getElapsedTime();

        // ---------------------------------------------------------
        // INTRO TIMELINE
        // 0s → show upper universe
        // 0-4.2s → zoom into earth + move it toward center
        // after that hide landing automatically
        // ---------------------------------------------------------
        if (!introFinished) {
          const elapsed = (performance.now() - introStart) / 1000;
          const progress = Math.min(elapsed / 4.2, 1);

          // smooth ease
          const eased = 1 - Math.pow(1 - progress, 3);

          // zoom camera from far universe -> close earth
          currentZoom = 28 - (28 - 11) * eased;
          targetZoom = currentZoom;

          // rotate scene from top/right universe toward main hero angle
          rotX = -0.18 + (0.12 + 0.18) * eased;
          rotY = -0.75 + (-0.45 + 0.75) * eased;

          // move earth from upper universe position to hero position
          if (planetGroup) {
            planetGroup.position.x = 6.2 + (2.2 - 6.2) * eased;
            planetGroup.position.y = 3.3 + (-0.5 - 3.3) * eased;
            planetGroup.position.z = -2.5 + (0 - -2.5) * eased;
          }

          // move sun slightly outward so focus shifts to planet
          if (sunGroup) {
            sunGroup.position.x = 11 + (9.5 - 11) * eased;
            sunGroup.position.y = 7.5 + (6.2 - 7.5) * eased;
          }

          if (progress >= 1) {
            introFinished = true;

            // small delay then fade landing out
            setTimeout(() => {
              setHideLanding(true);
            }, 350);
          }
        } else {
          currentZoom += (targetZoom - currentZoom) * 0.06;
        }

        camera.position.z = currentZoom;

        // auto motion
        if (planet) planet.rotation.y += 0.0018;
        if (clouds) clouds.rotation.y += 0.0026;
        if (moonPivot) moonPivot.rotation.y += 0.0035;

        if (orbitRing1) orbitRing1.rotation.z += 0.0007;
        if (orbitRing2) orbitRing2.rotation.z -= 0.00035;
        if (orbitRing3) orbitRing3.rotation.z += 0.00022;

        if (stars) {
          stars.rotation.y += 0.00008;
          stars.rotation.x = Math.sin(t * 0.06) * 0.02;
        }

        if (sunGlow) {
          sunGlow.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04);
        }

        // floating only after intro settles
        if (planetGroup && introFinished) {
          planetGroup.position.y =
            -0.5 + Math.sin(t * 0.45) * 0.12;
        }

        scene.rotation.x += (rotX - scene.rotation.x) * 0.06;
        scene.rotation.y += (rotY - scene.rotation.y) * 0.06;

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(frameId);

        window.removeEventListener("resize", resizeHandler);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);

        container.removeEventListener("pointerdown", onPointerDown);
        container.removeEventListener("wheel", onWheel);

        if (scene) {
          scene.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose?.();

            if (obj.material) {
              if (Array.isArray(obj.material)) {
                obj.material.forEach((m) => {
                  m.map?.dispose?.();
                  m.dispose?.();
                });
              } else {
                obj.material.map?.dispose?.();
                obj.material.dispose?.();
              }
            }
          });
        }

        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.error("3D background failed:", err);
      setFallback(true);

      if (renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose?.();
    }
  }, []);

  if (hideLanding) return null;

  if (fallback) {
    return <div className="space-bg-fallback landing-fallback" />;
  }

  return (
    <div className={`space-background-3d landing-intro ${hideLanding ? "hide" : ""}`} aria-hidden="true">
      <div ref={mountRef} className="space-background-3d__canvas" />
      <div className="space-background-3d__overlay" />
      <div className="landing-vignette" />
    </div>
  );
}
















































// "use client";

// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";

// export default function AnimationLanding() {
//   const mountRef = useRef(null);
//   const [fallback, setFallback] = useState(false);

//   useEffect(() => {
//     if (!mountRef.current) return;

//     const container = mountRef.current;

//     let renderer = null;
//     let scene = null;
//     let camera = null;
//     let frameId = null;

//     let resizeHandler = null;
//     let onPointerDown = null;
//     let onPointerMove = null;
//     let onPointerUp = null;
//     let onWheel = null;
//     let onTouchStart = null;
//     let onTouchMove = null;
//     let onTouchEnd = null;
//     let onDoubleClick = null;

//     let planetGroup = null;
//     let planet = null;
//     let clouds = null;
//     let moonPivot = null;
//     let stars = null;
//     let orbitRing1 = null;
//     let orbitRing2 = null;
//     let orbitRing3 = null;
//     let sunGlow = null;

//     let dragging = false;
//     let lastX = 0;
//     let lastY = 0;

//     let rotX = 0.12;
//     let rotY = -0.45;

//     let targetZoom = 11;
//     let currentZoom = 11;

//     const createRenderer = () => {
//       try {
//         const testCanvas = document.createElement("canvas");
//         const testGl =
//           testCanvas.getContext("webgl2", { alpha: true, antialias: true }) ||
//           testCanvas.getContext("webgl", { alpha: true, antialias: true }) ||
//           testCanvas.getContext("experimental-webgl");

//         if (!testGl) return null;

//         const r = new THREE.WebGLRenderer({
//           antialias: true,
//           alpha: true,
//           powerPreference: "high-performance",
//           preserveDrawingBuffer: false,
//         });

//         r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
//         r.setClearColor(0x000000, 0);
//         r.outputColorSpace = THREE.SRGBColorSpace;

//         return r;
//       } catch (err) {
//         return null;
//       }
//     };

//     renderer = createRenderer();

//     if (!renderer) {
//       setFallback(true);
//       return;
//     }

//     try {
//       scene = new THREE.Scene();

//       camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000);
//       camera.position.set(0, 0.5, currentZoom);

//       container.appendChild(renderer.domElement);

//       // =========================================================
//       // LIGHTS
//       // =========================================================
//       scene.add(new THREE.AmbientLight(0xffffff, 0.95));

//       const sunLight = new THREE.PointLight(0xffddaa, 3.2, 3000);
//       sunLight.position.set(15, 7, 10);
//       scene.add(sunLight);

//       const blueLight = new THREE.PointLight(0x4da6ff, 1.2, 2000);
//       blueLight.position.set(-10, -4, 8);
//       scene.add(blueLight);

//       const rimLight = new THREE.PointLight(0x7cc8ff, 0.9, 1800);
//       rimLight.position.set(-8, 5, -8);
//       scene.add(rimLight);

//       // =========================================================
//       // SUN GLOW (top-right)
//       // =========================================================
//       const sunGroup = new THREE.Group();
//       sunGroup.position.set(7.5, 3.6, -2);
//       scene.add(sunGroup);

//       const sunCore = new THREE.Mesh(
//         new THREE.SphereGeometry(0.8, 32, 32),
//         new THREE.MeshBasicMaterial({
//           color: 0xffc85a,
//           transparent: true,
//           opacity: 0.95,
//         })
//       );
//       sunGroup.add(sunCore);

//       sunGlow = new THREE.Mesh(
//         new THREE.SphereGeometry(1.7, 32, 32),
//         new THREE.MeshBasicMaterial({
//           color: 0xffb347,
//           transparent: true,
//           opacity: 0.18,
//         })
//       );
//       sunGroup.add(sunGlow);

//       const sunGlowOuter = new THREE.Mesh(
//         new THREE.SphereGeometry(2.6, 32, 32),
//         new THREE.MeshBasicMaterial({
//           color: 0xff8a33,
//           transparent: true,
//           opacity: 0.08,
//         })
//       );
//       sunGroup.add(sunGlowOuter);

//       // =========================================================
//       // PLANET GROUP
//       // =========================================================
//       planetGroup = new THREE.Group();
//       planetGroup.position.set(2.2, -0.5, 0);
//       scene.add(planetGroup);

//       // ---------------- PLANET ----------------
//       const planetGeometry = new THREE.SphereGeometry(2.3, 96, 96);
//       const planetMaterial = new THREE.MeshPhongMaterial({
//         color: 0x0f3d91,
//         shininess: 22,
//         specular: 0x4da6ff,
//         emissive: 0x071a45,
//         emissiveIntensity: 0.28,
//       });

//       planet = new THREE.Mesh(planetGeometry, planetMaterial);
//       planetGroup.add(planet);

//       // ---------------- LAND TEXTURE ----------------
//       const landCanvas = document.createElement("canvas");
//       landCanvas.width = 2048;
//       landCanvas.height = 1024;
//       const landCtx = landCanvas.getContext("2d");

//       if (landCtx) {
//         landCtx.clearRect(0, 0, landCanvas.width, landCanvas.height);

//         const drawBlob = (x, y, rx, ry, rot = 0, color = "#5bd08a") => {
//           landCtx.save();
//           landCtx.translate(x, y);
//           landCtx.rotate(rot);
//           landCtx.fillStyle = color;
//           landCtx.beginPath();
//           landCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
//           landCtx.fill();
//           landCtx.restore();
//         };

//         // stylized continents
//         drawBlob(330, 260, 180, 90, -0.25);
//         drawBlob(420, 420, 90, 110, 0.1);
//         drawBlob(520, 650, 70, 150, 0.18);
//         drawBlob(980, 260, 110, 70, 0.1);
//         drawBlob(1080, 470, 150, 220, 0.12);
//         drawBlob(1450, 300, 280, 110, 0.06);
//         drawBlob(1600, 760, 120, 70, 0.12);
//         drawBlob(1605, 330, 18, 28, -0.4, "#7ce59a");
//         drawBlob(1635, 360, 12, 20, -0.2, "#7ce59a");

//         const landTexture = new THREE.CanvasTexture(landCanvas);
//         landTexture.colorSpace = THREE.SRGBColorSpace;

//         const landMesh = new THREE.Mesh(
//           new THREE.SphereGeometry(2.315, 96, 96),
//           new THREE.MeshPhongMaterial({
//             map: landTexture,
//             transparent: true,
//             depthWrite: false,
//           })
//         );

//         planet.add(landMesh);
//       }

//       // ---------------- CITY LIGHTS ----------------
//       const cityCanvas = document.createElement("canvas");
//       cityCanvas.width = 2048;
//       cityCanvas.height = 1024;
//       const cityCtx = cityCanvas.getContext("2d");

//       if (cityCtx) {
//         cityCtx.clearRect(0, 0, cityCanvas.width, cityCanvas.height);

//         for (let i = 0; i < 1400; i++) {
//           const x = Math.random() * cityCanvas.width;
//           const y = Math.random() * cityCanvas.height;
//           const r = Math.random() * 1.8 + 0.4;

//           cityCtx.beginPath();
//           cityCtx.fillStyle =
//             Math.random() > 0.5 ? "rgba(255,190,90,0.9)" : "rgba(255,120,40,0.7)";
//           cityCtx.arc(x, y, r, 0, Math.PI * 2);
//           cityCtx.fill();
//         }

//         const cityTexture = new THREE.CanvasTexture(cityCanvas);
//         cityTexture.colorSpace = THREE.SRGBColorSpace;

//         const cityMesh = new THREE.Mesh(
//           new THREE.SphereGeometry(2.322, 96, 96),
//           new THREE.MeshBasicMaterial({
//             map: cityTexture,
//             transparent: true,
//             opacity: 0.5,
//             blending: THREE.AdditiveBlending,
//             depthWrite: false,
//           })
//         );

//         planet.add(cityMesh);
//       }

//       // ---------------- CLOUDS ----------------
//       const cloudCanvas = document.createElement("canvas");
//       cloudCanvas.width = 2048;
//       cloudCanvas.height = 1024;
//       const cloudCtx = cloudCanvas.getContext("2d");

//       if (cloudCtx) {
//         for (let i = 0; i < 260; i++) {
//           cloudCtx.save();
//           cloudCtx.globalAlpha = 0.04 + Math.random() * 0.08;
//           cloudCtx.fillStyle = "#ffffff";
//           cloudCtx.translate(
//             Math.random() * cloudCanvas.width,
//             Math.random() * cloudCanvas.height
//           );
//           cloudCtx.rotate(Math.random() * Math.PI);
//           cloudCtx.beginPath();
//           cloudCtx.ellipse(
//             0,
//             0,
//             30 + Math.random() * 80,
//             10 + Math.random() * 28,
//             0,
//             0,
//             Math.PI * 2
//           );
//           cloudCtx.fill();
//           cloudCtx.restore();
//         }

//         const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
//         cloudTexture.colorSpace = THREE.SRGBColorSpace;

//         clouds = new THREE.Mesh(
//           new THREE.SphereGeometry(2.39, 96, 96),
//           new THREE.MeshPhongMaterial({
//             map: cloudTexture,
//             transparent: true,
//             opacity: 0.32,
//             depthWrite: false,
//           })
//         );

//         planet.add(clouds);
//       }

//       // ---------------- ATMOSPHERE ----------------
//       const atmosphere = new THREE.Mesh(
//         new THREE.SphereGeometry(2.55, 96, 96),
//         new THREE.MeshBasicMaterial({
//           color: 0x66c2ff,
//           transparent: true,
//           opacity: 0.16,
//           side: THREE.BackSide,
//         })
//       );
//       planet.add(atmosphere);

//       // =========================================================
//       // ORBIT RINGS
//       // =========================================================
//       orbitRing1 = new THREE.Mesh(
//         new THREE.TorusGeometry(3.2, 0.015, 16, 240),
//         new THREE.MeshBasicMaterial({
//           color: 0x8fd3ff,
//           transparent: true,
//           opacity: 0.55,
//         })
//       );
//       orbitRing1.rotation.x = Math.PI / 2.55;
//       orbitRing1.rotation.y = 0.25;
//       planetGroup.add(orbitRing1);

//       orbitRing2 = new THREE.Mesh(
//         new THREE.TorusGeometry(4.3, 0.018, 16, 260),
//         new THREE.MeshBasicMaterial({
//           color: 0xffffff,
//           transparent: true,
//           opacity: 0.22,
//         })
//       );
//       orbitRing2.rotation.x = Math.PI / 2.85;
//       orbitRing2.rotation.z = 0.45;
//       planetGroup.add(orbitRing2);

//       orbitRing3 = new THREE.Mesh(
//         new THREE.TorusGeometry(5.2, 0.012, 16, 280),
//         new THREE.MeshBasicMaterial({
//           color: 0x5ea9ff,
//           transparent: true,
//           opacity: 0.16,
//         })
//       );
//       orbitRing3.rotation.x = Math.PI / 2.3;
//       orbitRing3.rotation.z = -0.28;
//       planetGroup.add(orbitRing3);

//       // =========================================================
//       // MOON ORBIT
//       // =========================================================
//       moonPivot = new THREE.Group();
//       planetGroup.add(moonPivot);

//       const moon = new THREE.Mesh(
//         new THREE.SphereGeometry(0.42, 48, 48),
//         new THREE.MeshPhongMaterial({
//           color: 0xe6e7eb,
//           shininess: 6,
//           specular: 0x666666,
//         })
//       );
//       moon.position.set(-4.3, -0.9, 0.8);
//       moonPivot.add(moon);

//       const moonGlow = new THREE.Mesh(
//         new THREE.SphereGeometry(0.56, 32, 32),
//         new THREE.MeshBasicMaterial({
//           color: 0xffffff,
//           transparent: true,
//           opacity: 0.08,
//         })
//       );
//       moon.add(moonGlow);

//       // =========================================================
//       // STARS
//       // =========================================================
//       const starGeometry = new THREE.BufferGeometry();
//       const starCount = 4200;
//       const positions = new Float32Array(starCount * 3);

//       for (let i = 0; i < starCount; i++) {
//         const i3 = i * 3;
//         positions[i3] = (Math.random() - 0.5) * 160;
//         positions[i3 + 1] = (Math.random() - 0.5) * 90;
//         positions[i3 + 2] = (Math.random() - 0.5) * 120;
//       }

//       starGeometry.setAttribute(
//         "position",
//         new THREE.BufferAttribute(positions, 3)
//       );

//       const starMaterial = new THREE.PointsMaterial({
//         color: 0xffffff,
//         size: 0.11,
//         transparent: true,
//         opacity: 0.9,
//         sizeAttenuation: true,
//       });

//       stars = new THREE.Points(starGeometry, starMaterial);
//       scene.add(stars);

//       // =========================================================
//       // RESIZE
//       // =========================================================
//       const applySize = () => {
//         if (!container || !renderer || !camera) return;

//         const width = container.clientWidth || window.innerWidth;
//         const height = container.clientHeight || window.innerHeight;

//         if (!width || !height) return;

//         renderer.setSize(width, height, false);
//         camera.aspect = width / height;
//         camera.updateProjectionMatrix();
//       };

//       resizeHandler = () => applySize();
//       applySize();
//       window.addEventListener("resize", resizeHandler);

//       // =========================================================
//       // INTERACTION
//       // =========================================================
//       onPointerDown = (e) => {
//         dragging = true;
//         lastX = e.clientX;
//         lastY = e.clientY;
//       };

//       onPointerMove = (e) => {
//         if (!dragging) return;

//         const dx = e.clientX - lastX;
//         const dy = e.clientY - lastY;

//         lastX = e.clientX;
//         lastY = e.clientY;

//         rotY += dx * 0.0055;
//         rotX += dy * 0.0035;

//         rotX = Math.max(-0.6, Math.min(0.6, rotX));
//       };

//       onPointerUp = () => {
//         dragging = false;
//       };

//       onWheel = (e) => {
//         e.preventDefault();
//         targetZoom += e.deltaY * 0.004;
//         targetZoom = Math.max(8.5, Math.min(14, targetZoom));
//       };

//       let pinchStart = null;

//       const getDistance = (touches) => {
//         const dx = touches[0].clientX - touches[1].clientX;
//         const dy = touches[0].clientY - touches[1].clientY;
//         return Math.sqrt(dx * dx + dy * dy);
//       };

//       onTouchStart = (e) => {
//         if (e.touches.length === 1) {
//           dragging = true;
//           lastX = e.touches[0].clientX;
//           lastY = e.touches[0].clientY;
//         }

//         if (e.touches.length === 2) {
//           pinchStart = getDistance(e.touches);
//         }
//       };

//       onTouchMove = (e) => {
//         if (e.touches.length === 1 && dragging) {
//           const dx = e.touches[0].clientX - lastX;
//           const dy = e.touches[0].clientY - lastY;

//           lastX = e.touches[0].clientX;
//           lastY = e.touches[0].clientY;

//           rotY += dx * 0.0055;
//           rotX += dy * 0.0035;
//           rotX = Math.max(-0.6, Math.min(0.6, rotX));
//         }

//         if (e.touches.length === 2 && pinchStart) {
//           const now = getDistance(e.touches);
//           const diff = pinchStart - now;

//           targetZoom += diff * 0.01;
//           targetZoom = Math.max(8.5, Math.min(14, targetZoom));
//           pinchStart = now;
//         }
//       };

//       onTouchEnd = () => {
//         dragging = false;
//         pinchStart = null;
//       };

//       onDoubleClick = () => {
//         rotX = 0.12;
//         rotY = -0.45;
//         targetZoom = 11;
//       };

//       container.addEventListener("pointerdown", onPointerDown);
//       window.addEventListener("pointermove", onPointerMove);
//       window.addEventListener("pointerup", onPointerUp);
//       container.addEventListener("wheel", onWheel, { passive: false });
//       container.addEventListener("touchstart", onTouchStart, { passive: true });
//       container.addEventListener("touchmove", onTouchMove, { passive: true });
//       container.addEventListener("touchend", onTouchEnd);
//       container.addEventListener("dblclick", onDoubleClick);

//       // =========================================================
//       // ANIMATION LOOP
//       // =========================================================
//       const clock = new THREE.Clock();

//       const animate = () => {
//         frameId = requestAnimationFrame(animate);

//         const t = clock.getElapsedTime();

//         currentZoom += (targetZoom - currentZoom) * 0.06;
//         camera.position.z = currentZoom;

//         // auto movement
//         if (planet) planet.rotation.y += 0.0018;
//         if (clouds) clouds.rotation.y += 0.0026;
//         if (moonPivot) moonPivot.rotation.y += 0.0035;

//         if (orbitRing1) orbitRing1.rotation.z += 0.0007;
//         if (orbitRing2) orbitRing2.rotation.z -= 0.00035;
//         if (orbitRing3) orbitRing3.rotation.z += 0.00022;

//         if (stars) {
//           stars.rotation.y += 0.00008;
//           stars.rotation.x = Math.sin(t * 0.06) * 0.02;
//         }

//         if (sunGlow) {
//           sunGlow.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04);
//         }

//         // slight floating motion
//         if (planetGroup) {
//           planetGroup.position.y = -0.5 + Math.sin(t * 0.45) * 0.12;
//         }

//         scene.rotation.x += (rotX - scene.rotation.x) * 0.06;
//         scene.rotation.y += (rotY - scene.rotation.y) * 0.06;

//         renderer.render(scene, camera);
//       };

//       animate();

//       return () => {
//         cancelAnimationFrame(frameId);

//         window.removeEventListener("resize", resizeHandler);
//         window.removeEventListener("pointermove", onPointerMove);
//         window.removeEventListener("pointerup", onPointerUp);

//         container.removeEventListener("pointerdown", onPointerDown);
//         container.removeEventListener("wheel", onWheel);
//         container.removeEventListener("touchstart", onTouchStart);
//         container.removeEventListener("touchmove", onTouchMove);
//         container.removeEventListener("touchend", onTouchEnd);
//         container.removeEventListener("dblclick", onDoubleClick);

//         if (scene) {
//           scene.traverse((obj) => {
//             if (obj.geometry) obj.geometry.dispose?.();

//             if (obj.material) {
//               if (Array.isArray(obj.material)) {
//                 obj.material.forEach((m) => {
//                   m.map?.dispose?.();
//                   m.dispose?.();
//                 });
//               } else {
//                 obj.material.map?.dispose?.();
//                 obj.material.dispose?.();
//               }
//             }
//           });
//         }

//         if (renderer) {
//           renderer.dispose();
//           if (renderer.domElement && container.contains(renderer.domElement)) {
//             container.removeChild(renderer.domElement);
//           }
//         }
//       };
//     } catch (err) {
//       console.error("3D background failed:", err);
//       setFallback(true);

//       if (renderer?.domElement && container.contains(renderer.domElement)) {
//         container.removeChild(renderer.domElement);
//       }
//       renderer?.dispose?.();
//     }
//   }, []);

//   if (fallback) {
//     return <div className="space-bg-fallback" />;
//   }

//   return (
//     <div className="space-background-3d" aria-hidden="true">
//       <div ref={mountRef} className="space-background-3d__canvas" />
//       <div className="space-background-3d__overlay" />
//     </div>
//   );
// }


























// "use client";

// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";

// export default function AnimationLanding({ onAnimationComplete }) {
//   const mountRef = useRef(null);
//   const [fallback, setFallback] = useState(false);

//   useEffect(() => {
//     if (!mountRef.current) return;

//     const container = mountRef.current;

//     let renderer = null;
//     let scene = null;
//     let camera = null;
//     let frameId = null;
//     let resizeHandler = null;

//     let earth = null;
//     let clouds = null;
//     let moonPivot = null;
//     let stars = null;
//     let orbitRing = null;

//     let dragging = false;
//     let lastX = 0;
//     let lastY = 0;
//     let rotX = 0.18;
//     let rotY = -0.45;
//     let targetZoom = 8.5;
//     let currentZoom = 8.5;
//     let opened = false;

//     const triggerOpen = () => {
//       if (opened) return;
//       opened = true;

//       if (onAnimationComplete) {
//         onAnimationComplete();
//       }
//     };

//     const createRenderer = () => {
//       try {
//         const testCanvas = document.createElement("canvas");
//         const testGl =
//           testCanvas.getContext("webgl2", { alpha: true, antialias: true }) ||
//           testCanvas.getContext("webgl", { alpha: true, antialias: true }) ||
//           testCanvas.getContext("experimental-webgl");

//         if (!testGl) return null;

//         const r = new THREE.WebGLRenderer({
//           antialias: true,
//           alpha: true,
//           powerPreference: "default",
//           preserveDrawingBuffer: false,
//         });

//         r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
//         r.outputColorSpace = THREE.SRGBColorSpace;
//         r.setClearColor(0x000000, 0);

//         return r;
//       } catch (err) {
//         return null;
//       }
//     };

//     renderer = createRenderer();

//     if (!renderer) {
//       setFallback(true);
//       return;
//     }

//     try {
//       scene = new THREE.Scene();

//       camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
//       camera.position.set(0, 0.8, currentZoom);

//       container.appendChild(renderer.domElement);

//       // --------------------------
//       // Lights
//       // --------------------------
//       scene.add(new THREE.AmbientLight(0xffffff, 1.1));

//       const sunLight = new THREE.PointLight(0xffffff, 2.2, 2000);
//       sunLight.position.set(260, 120, 260);
//       scene.add(sunLight);

//       const blueLight = new THREE.PointLight(0x7cc8ff, 1.2, 1500);
//       blueLight.position.set(-220, -80, 180);
//       scene.add(blueLight);

//       // --------------------------
//       // Earth group
//       // --------------------------
//       const earthGroup = new THREE.Group();
//       earthGroup.position.set(0.9, 0.2, 0);
//       scene.add(earthGroup);

//       // Earth
//       const earthGeometry = new THREE.SphereGeometry(1.45, 64, 64);
//       const earthMaterial = new THREE.MeshPhongMaterial({
//         color: 0x1d4ed8,
//         shininess: 18,
//         specular: 0x3b82f6,
//         emissive: 0x0a2d75,
//         emissiveIntensity: 0.22,
//       });

//       earth = new THREE.Mesh(earthGeometry, earthMaterial);
//       earthGroup.add(earth);

//       // Simple continents effect
//       const landGeometry = new THREE.SphereGeometry(1.455, 64, 64);
//       const landCanvas = document.createElement("canvas");
//       landCanvas.width = 1024;
//       landCanvas.height = 512;
//       const landCtx = landCanvas.getContext("2d");

//       if (landCtx) {
//         landCtx.fillStyle = "rgba(0,0,0,0)";
//         landCtx.fillRect(0, 0, 1024, 512);

//         const drawLand = (x, y, rx, ry, rot = 0, color = "#58b368") => {
//           landCtx.save();
//           landCtx.translate(x, y);
//           landCtx.rotate(rot);
//           landCtx.fillStyle = color;
//           landCtx.beginPath();
//           landCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
//           landCtx.fill();
//           landCtx.restore();
//         };

//         drawLand(170, 130, 90, 55, -0.2);
//         drawLand(210, 215, 38, 42, 0.2);
//         drawLand(260, 320, 42, 72, 0.16);
//         drawLand(520, 140, 46, 34, 0.1);
//         drawLand(550, 240, 60, 90, 0.1);
//         drawLand(710, 150, 140, 70, 0.04);
//         drawLand(785, 160, 10, 20, -0.35, "#7cd37d");
//         drawLand(800, 180, 7, 12, -0.2, "#7cd37d");
//         drawLand(790, 380, 55, 35, 0.1);

//         const landTexture = new THREE.CanvasTexture(landCanvas);
//         const landMaterial = new THREE.MeshPhongMaterial({
//           map: landTexture,
//           transparent: true,
//           depthWrite: false,
//         });

//         const landMesh = new THREE.Mesh(landGeometry, landMaterial);
//         earth.add(landMesh);
//       }

//       // Clouds
//       const cloudGeometry = new THREE.SphereGeometry(1.5, 64, 64);
//       const cloudCanvas = document.createElement("canvas");
//       cloudCanvas.width = 1024;
//       cloudCanvas.height = 512;
//       const cloudCtx = cloudCanvas.getContext("2d");

//       if (cloudCtx) {
//         for (let i = 0; i < 140; i++) {
//           cloudCtx.save();
//           cloudCtx.globalAlpha = 0.05 + Math.random() * 0.08;
//           cloudCtx.fillStyle = "#ffffff";
//           cloudCtx.translate(Math.random() * 1024, Math.random() * 512);
//           cloudCtx.rotate(Math.random() * Math.PI);
//           cloudCtx.beginPath();
//           cloudCtx.ellipse(
//             0,
//             0,
//             18 + Math.random() * 50,
//             8 + Math.random() * 18,
//             0,
//             0,
//             Math.PI * 2
//           );
//           cloudCtx.fill();
//           cloudCtx.restore();
//         }

//         const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
//         const cloudMaterial = new THREE.MeshPhongMaterial({
//           map: cloudTexture,
//           transparent: true,
//           opacity: 0.42,
//           depthWrite: false,
//         });

//         clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
//         earth.add(clouds);
//       }

//       // Atmosphere glow
//       const atmosphere = new THREE.Mesh(
//         new THREE.SphereGeometry(1.62, 64, 64),
//         new THREE.MeshBasicMaterial({
//           color: 0x6cc6ff,
//           transparent: true,
//           opacity: 0.12,
//           side: THREE.BackSide,
//         })
//       );
//       earth.add(atmosphere);

//       // Orbit ring around earth
//       orbitRing = new THREE.Mesh(
//         new THREE.TorusGeometry(2.05, 0.02, 16, 180),
//         new THREE.MeshBasicMaterial({
//           color: 0x7dd3fc,
//           transparent: true,
//           opacity: 0.75,
//         })
//       );
//       orbitRing.rotation.x = Math.PI / 2.7;
//       earthGroup.add(orbitRing);

//       // Moon orbit pivot
//       moonPivot = new THREE.Group();
//       earthGroup.add(moonPivot);

//       // Moon
//       const moon = new THREE.Mesh(
//         new THREE.SphereGeometry(0.22, 32, 32),
//         new THREE.MeshPhongMaterial({
//           color: 0xe5e7eb,
//           shininess: 5,
//           specular: 0x666666,
//         })
//       );
//       moon.position.set(2.3, 0.25, -0.15);
//       moonPivot.add(moon);

//       // Moon glow
//       const moonGlow = new THREE.Mesh(
//         new THREE.SphereGeometry(0.28, 24, 24),
//         new THREE.MeshBasicMaterial({
//           color: 0xffffff,
//           transparent: true,
//           opacity: 0.12,
//         })
//       );
//       moon.add(moonGlow);

//       // Stars
//       const starGeometry = new THREE.BufferGeometry();
//       const starCount = 2200;
//       const positions = new Float32Array(starCount * 3);

//       for (let i = 0; i < starCount; i++) {
//         const i3 = i * 3;
//         positions[i3] = (Math.random() - 0.5) * 120;
//         positions[i3 + 1] = (Math.random() - 0.5) * 70;
//         positions[i3 + 2] = (Math.random() - 0.5) * 90;
//       }

//       starGeometry.setAttribute(
//         "position",
//         new THREE.BufferAttribute(positions, 3)
//       );

//       const starMaterial = new THREE.PointsMaterial({
//         color: 0xffffff,
//         size: 0.12,
//         transparent: true,
//         opacity: 0.9,
//         sizeAttenuation: true,
//       });

//       stars = new THREE.Points(starGeometry, starMaterial);
//       scene.add(stars);

//       // --------------------------
//       // Resize
//       // --------------------------
//       const applySize = () => {
//         if (!container || !renderer || !camera) return;

//         const width = container.clientWidth || window.innerWidth;
//         const height = container.clientHeight || window.innerHeight;

//         if (!width || !height) return;

//         renderer.setSize(width, height, false);
//         camera.aspect = width / height;
//         camera.updateProjectionMatrix();
//       };

//       resizeHandler = () => applySize();
//       applySize();
//       window.addEventListener("resize", resizeHandler);

//       // --------------------------
//       // Interaction
//       // --------------------------
//       const onPointerDown = (e) => {
//         dragging = true;
//         lastX = e.clientX;
//         lastY = e.clientY;
//       };

//       const onPointerMove = (e) => {
//         if (!dragging) return;

//         const dx = e.clientX - lastX;
//         const dy = e.clientY - lastY;

//         lastX = e.clientX;
//         lastY = e.clientY;

//         rotY += dx * 0.006;
//         rotX += dy * 0.004;
//         rotX = Math.max(-0.8, Math.min(0.8, rotX));
//       };

//       const onPointerUp = () => {
//         dragging = false;
//       };

//       const onWheel = (e) => {
//         e.preventDefault();

//         targetZoom += e.deltaY * 0.004;
//         targetZoom = Math.max(3.2, Math.min(10, targetZoom));

//         if (targetZoom <= 3.6) {
//           triggerOpen();
//         }
//       };

//       let pinchStart = null;

//       const getDistance = (touches) => {
//         const dx = touches[0].clientX - touches[1].clientX;
//         const dy = touches[0].clientY - touches[1].clientY;
//         return Math.sqrt(dx * dx + dy * dy);
//       };

//       const onTouchStart = (e) => {
//         if (e.touches.length === 1) {
//           dragging = true;
//           lastX = e.touches[0].clientX;
//           lastY = e.touches[0].clientY;
//         }

//         if (e.touches.length === 2) {
//           pinchStart = getDistance(e.touches);
//         }
//       };

//       const onTouchMove = (e) => {
//         if (e.touches.length === 1 && dragging) {
//           const dx = e.touches[0].clientX - lastX;
//           const dy = e.touches[0].clientY - lastY;

//           lastX = e.touches[0].clientX;
//           lastY = e.touches[0].clientY;

//           rotY += dx * 0.006;
//           rotX += dy * 0.004;
//           rotX = Math.max(-0.8, Math.min(0.8, rotX));
//         }

//         if (e.touches.length === 2 && pinchStart) {
//           const now = getDistance(e.touches);
//           const diff = pinchStart - now;

//           targetZoom += diff * 0.01;
//           targetZoom = Math.max(3.2, Math.min(10, targetZoom));

//           pinchStart = now;

//           if (targetZoom <= 3.6) {
//             triggerOpen();
//           }
//         }
//       };

//       const onTouchEnd = () => {
//         dragging = false;
//         pinchStart = null;
//       };

//       const onDoubleClick = () => {
//         targetZoom = 3.3;
//         triggerOpen();
//       };

//       container.addEventListener("pointerdown", onPointerDown);
//       window.addEventListener("pointermove", onPointerMove);
//       window.addEventListener("pointerup", onPointerUp);
//       container.addEventListener("wheel", onWheel, { passive: false });
//       container.addEventListener("touchstart", onTouchStart, { passive: true });
//       container.addEventListener("touchmove", onTouchMove, { passive: true });
//       container.addEventListener("touchend", onTouchEnd);
//       container.addEventListener("dblclick", onDoubleClick);

//       // --------------------------
//       // Animate
//       // --------------------------
//       const animate = () => {
//         frameId = requestAnimationFrame(animate);

//         currentZoom += (targetZoom - currentZoom) * 0.08;
//         camera.position.z = currentZoom;

//         if (earth) earth.rotation.y += 0.003;
//         if (clouds) clouds.rotation.y += 0.0038;
//         if (moonPivot) moonPivot.rotation.y += 0.01;
//         if (orbitRing) orbitRing.rotation.z += 0.0012;
//         if (stars) stars.rotation.y += 0.0002;

//         scene.rotation.x += (rotX - scene.rotation.x) * 0.08;
//         scene.rotation.y += (rotY - scene.rotation.y) * 0.08;

//         renderer.render(scene, camera);
//       };

//       animate();

//       // Cleanup
//       return () => {
//         cancelAnimationFrame(frameId);

//         window.removeEventListener("resize", resizeHandler);
//         window.removeEventListener("pointermove", onPointerMove);
//         window.removeEventListener("pointerup", onPointerUp);

//         container.removeEventListener("pointerdown", onPointerDown);
//         container.removeEventListener("wheel", onWheel);
//         container.removeEventListener("touchstart", onTouchStart);
//         container.removeEventListener("touchmove", onTouchMove);
//         container.removeEventListener("touchend", onTouchEnd);
//         container.removeEventListener("dblclick", onDoubleClick);

//         if (renderer) {
//           renderer.dispose();
//           if (renderer.domElement && container.contains(renderer.domElement)) {
//             container.removeChild(renderer.domElement);
//           }
//         }

//         scene?.traverse((obj) => {
//           if (obj.geometry) obj.geometry.dispose?.();

//           if (obj.material) {
//             if (Array.isArray(obj.material)) {
//               obj.material.forEach((m) => {
//                 m.map?.dispose?.();
//                 m.dispose?.();
//               });
//             } else {
//               obj.material.map?.dispose?.();
//               obj.material.dispose?.();
//             }
//           }
//         });
//       };
//     } catch (err) {
//       console.error("AnimationLanding failed:", err);
//       setFallback(true);

//       if (renderer?.domElement && container.contains(renderer.domElement)) {
//         container.removeChild(renderer.domElement);
//       }
//       renderer?.dispose?.();
//     }
//   }, [onAnimationComplete]);

//   if (fallback) {
//     return (
//       <div className="animation-landing animation-landing-fallback">
//         <div className="animation-landing-fallback__bg" />
//         <div className="animation-landing-fallback__content">
//           <div className="animation-landing-fallback__earth-wrap">
//             <div className="animation-landing-fallback__orbit" />
//             <div className="animation-landing-fallback__moon" />
//             <div className="animation-landing-fallback__earth" />
//           </div>

//           <h1>My Japan Dream</h1>
//           <p>Scroll / zoom / double-click to enter</p>

//           <button onClick={onAnimationComplete} className="animation-enter-btn">
//             Enter Site
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="animation-landing">
//       <div ref={mountRef} className="animation-landing-canvas" />

//       <div className="animation-landing-overlay">
//         <div className="animation-landing-text">
//           <div className="animation-landing-badge">日</div>
//           <h1>My Japan Dream</h1>
//           <p>Drag to rotate • Zoom in to enter</p>
//         </div>
//       </div>
//     </div>
//   );
// }
























// "use client";

// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// function canUseWebGL() {
//   if (typeof window === "undefined") return false;

//   try {
//     const canvas = document.createElement("canvas");
//     const gl =
//       canvas.getContext("webgl2", { alpha: true, antialias: true }) ||
//       canvas.getContext("webgl", { alpha: true, antialias: true }) ||
//       canvas.getContext("experimental-webgl");

//     return !!gl;
//   } catch {
//     return false;
//   }
// }

// function IntroFallback({ onEnter }) {
//   return (
//     <div
//       className="intro-landing"
//       style={{
//         position: "fixed",
//         inset: 0,
//         zIndex: 9999,
//         overflow: "hidden",
//         background:
//           "radial-gradient(circle at 20% 20%, rgba(40,90,180,0.35), transparent 30%), radial-gradient(circle at 80% 25%, rgba(0,153,255,0.18), transparent 25%), linear-gradient(180deg, #020611 0%, #050b18 100%)",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//       }}
//     >
//       {/* Stars */}
//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           backgroundImage: `
//             radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,0.9), transparent),
//             radial-gradient(2px 2px at 120px 160px, rgba(255,255,255,0.8), transparent),
//             radial-gradient(1.5px 1.5px at 240px 80px, rgba(255,255,255,0.8), transparent),
//             radial-gradient(2px 2px at 380px 220px, rgba(255,255,255,0.8), transparent),
//             radial-gradient(2px 2px at 520px 120px, rgba(255,255,255,0.8), transparent),
//             radial-gradient(1.5px 1.5px at 680px 280px, rgba(255,255,255,0.75), transparent),
//             radial-gradient(2px 2px at 820px 140px, rgba(255,255,255,0.8), transparent),
//             radial-gradient(1.5px 1.5px at 980px 300px, rgba(255,255,255,0.7), transparent)
//           `,
//           backgroundSize: "1000px 400px",
//           opacity: 0.9,
//         }}
//       />

//       {/* Earth */}
//       <div
//         style={{
//           position: "absolute",
//           width: "220px",
//           height: "220px",
//           borderRadius: "50%",
//           background:
//             "radial-gradient(circle at 35% 30%, #4cc9ff 0%, #2469ff 40%, #0b2d73 100%)",
//           boxShadow:
//             "0 0 60px rgba(58,143,255,0.35), inset -25px -20px 40px rgba(0,0,0,0.35)",
//           animation: "introFloat 6s ease-in-out infinite",
//         }}
//       >
//         <div
//           style={{
//             position: "absolute",
//             inset: "-10px",
//             borderRadius: "50%",
//             border: "1px solid rgba(132, 210, 255, 0.45)",
//             boxShadow: "0 0 35px rgba(96,165,250,0.28)",
//           }}
//         />

//         {/* fake continents */}
//         <span
//           style={{
//             position: "absolute",
//             left: "28%",
//             top: "30%",
//             width: "68px",
//             height: "42px",
//             borderRadius: "45% 55% 60% 40%",
//             background: "#59b96d",
//             transform: "rotate(-12deg)",
//             opacity: 0.95,
//           }}
//         />
//         <span
//           style={{
//             position: "absolute",
//             left: "46%",
//             top: "46%",
//             width: "42px",
//             height: "62px",
//             borderRadius: "48% 52% 40% 60%",
//             background: "#4ca95e",
//             transform: "rotate(16deg)",
//             opacity: 0.95,
//           }}
//         />
//       </div>

//       {/* Orbit */}
//       <div
//         style={{
//           position: "absolute",
//           width: "320px",
//           height: "320px",
//           borderRadius: "50%",
//           border: "1px solid rgba(125,211,252,0.45)",
//           transform: "rotateX(68deg)",
//           boxShadow: "0 0 20px rgba(56,189,248,0.12)",
//         }}
//       />

//       {/* Moon */}
//       <div
//         style={{
//           position: "absolute",
//           width: "24px",
//           height: "24px",
//           borderRadius: "50%",
//           background: "#eef4ff",
//           boxShadow: "0 0 18px rgba(255,255,255,0.4)",
//           animation: "moonOrbit 9s linear infinite",
//         }}
//       />

//       {/* Content */}
//       <div
//         style={{
//           position: "relative",
//           zIndex: 2,
//           textAlign: "center",
//           color: "#fff",
//           marginTop: "360px",
//           padding: "0 20px",
//         }}
//       >
//         <h2
//           style={{
//             fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
//             marginBottom: "12px",
//             fontWeight: 800,
//           }}
//         >
//           Japan Dream
//         </h2>

//         <p
//           style={{
//             margin: "0 auto 18px",
//             maxWidth: "620px",
//             color: "rgba(255,255,255,0.82)",
//             lineHeight: 1.6,
//           }}
//         >
//           3D intro could not start on this device/browser, so fallback mode is
//           being used.
//         </p>

//         <button
//           onClick={onEnter}
//           style={{
//             border: "none",
//             outline: "none",
//             padding: "12px 24px",
//             borderRadius: "999px",
//             fontWeight: 700,
//             cursor: "pointer",
//             background: "linear-gradient(135deg, #60a5fa, #2563eb)",
//             color: "#fff",
//             boxShadow: "0 12px 35px rgba(37,99,235,0.35)",
//           }}
//         >
//           Enter Website
//         </button>
//       </div>

//       <style jsx>{`
//         @keyframes introFloat {
//           0%,
//           100% {
//             transform: translateY(0px);
//           }
//           50% {
//             transform: translateY(-10px);
//           }
//         }

//         @keyframes moonOrbit {
//           0% {
//             transform: rotate(0deg) translateX(160px) rotate(0deg);
//           }
//           100% {
//             transform: rotate(360deg) translateX(160px) rotate(-360deg);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// export default function AnimationLanding({ onAnimationComplete }) {
//   const containerRef = useRef(null);
//   const [webglReady, setWebglReady] = useState(null);

//   useEffect(() => {
//     setWebglReady(canUseWebGL());
//   }, []);

//   useEffect(() => {
//     if (!webglReady) return;
//     if (!containerRef.current) return;

//     const container = containerRef.current;

//     let renderer;
//     let scene;
//     let camera;
//     let controls;
//     let animationId;
//     let resizeObserver;
//     let disposed = false;
//     let completed = false;

//     const safeComplete = () => {
//       if (completed) return;
//       completed = true;
//       if (typeof onAnimationComplete === "function") {
//         onAnimationComplete();
//       }
//     };

//     try {
//       // =========================
//       // Scene
//       // =========================
//       scene = new THREE.Scene();
//       scene.fog = new THREE.FogExp2(0x020611, 0.0016);

//       camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
//       camera.position.set(0, 0.8, 8.5);

//       renderer = new THREE.WebGLRenderer({
//         antialias: true,
//         alpha: true,
//         powerPreference: "high-performance",
//       });

//       renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
//       renderer.outputColorSpace = THREE.SRGBColorSpace;
//       renderer.setClearColor(0x000000, 0);

//       container.appendChild(renderer.domElement);

//       // =========================
//       // Lights
//       // =========================
//       const ambient = new THREE.AmbientLight(0xffffff, 1.25);
//       scene.add(ambient);

//       const sunLight = new THREE.PointLight(0xfff2c2, 18, 120);
//       sunLight.position.set(-8, 4, 8);
//       scene.add(sunLight);

//       const blueFill = new THREE.PointLight(0x6bb8ff, 10, 80);
//       blueFill.position.set(6, -2, 6);
//       scene.add(blueFill);

//       // =========================
//       // Stars
//       // =========================
//       const starGeometry = new THREE.BufferGeometry();
//       const starCount = 2200;
//       const starPositions = new Float32Array(starCount * 3);

//       for (let i = 0; i < starCount; i++) {
//         const i3 = i * 3;
//         starPositions[i3] = (Math.random() - 0.5) * 250;
//         starPositions[i3 + 1] = (Math.random() - 0.5) * 180;
//         starPositions[i3 + 2] = (Math.random() - 0.5) * 250;
//       }

//       starGeometry.setAttribute(
//         "position",
//         new THREE.BufferAttribute(starPositions, 3)
//       );

//       const starMaterial = new THREE.PointsMaterial({
//         color: 0xffffff,
//         size: 0.18,
//         transparent: true,
//         opacity: 0.95,
//         sizeAttenuation: true,
//       });

//       const stars = new THREE.Points(starGeometry, starMaterial);
//       scene.add(stars);

//       // =========================
//       // Earth texture
//       // =========================
//       const makeEarthTexture = () => {
//         const canvas = document.createElement("canvas");
//         canvas.width = 1024;
//         canvas.height = 512;
//         const ctx = canvas.getContext("2d");

//         const ocean = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
//         ocean.addColorStop(0, "#082e73");
//         ocean.addColorStop(0.25, "#0e4db8");
//         ocean.addColorStop(0.55, "#1d6de0");
//         ocean.addColorStop(1, "#0a2f7c");
//         ctx.fillStyle = ocean;
//         ctx.fillRect(0, 0, canvas.width, canvas.height);

//         const drawLand = (x, y, rx, ry, rot = 0, color = "#4da55d") => {
//           ctx.save();
//           ctx.translate(x, y);
//           ctx.rotate(rot);
//           ctx.fillStyle = color;
//           ctx.beginPath();
//           ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
//           ctx.fill();
//           ctx.restore();
//         };

//         drawLand(130, 120, 90, 45, -0.2, "#4fae5e");
//         drawLand(180, 220, 35, 70, 0.18, "#489d57");
//         drawLand(520, 130, 48, 35, 0.08, "#5ab868");
//         drawLand(560, 260, 60, 90, 0.05, "#4fa85e");
//         drawLand(740, 135, 145, 70, 0.02, "#5ab767");
//         drawLand(805, 190, 60, 35, -0.1, "#62bf6e");
//         drawLand(800, 385, 62, 35, 0.08, "#4aa25a");

//         for (let i = 0; i < 1600; i++) {
//           ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
//           ctx.fillRect(
//             Math.random() * canvas.width,
//             Math.random() * canvas.height,
//             Math.random() * 2 + 1,
//             Math.random() * 2 + 1
//           );
//         }

//         return new THREE.CanvasTexture(canvas);
//       };

//       const earthTexture = makeEarthTexture();

//       // =========================
//       // Earth
//       // =========================
//       const earthGroup = new THREE.Group();
//       scene.add(earthGroup);

//       const earthGeometry = new THREE.SphereGeometry(1.7, 72, 72);
//       const earthMaterial = new THREE.MeshStandardMaterial({
//         map: earthTexture,
//         roughness: 0.9,
//         metalness: 0.05,
//         emissive: new THREE.Color("#0a2b72"),
//         emissiveIntensity: 0.22,
//       });

//       const earth = new THREE.Mesh(earthGeometry, earthMaterial);
//       earthGroup.add(earth);

//       // Clouds
//       const cloudCanvas = document.createElement("canvas");
//       cloudCanvas.width = 1024;
//       cloudCanvas.height = 512;
//       const cloudCtx = cloudCanvas.getContext("2d");

//       for (let i = 0; i < 140; i++) {
//         cloudCtx.save();
//         cloudCtx.globalAlpha = 0.04 + Math.random() * 0.08;
//         cloudCtx.fillStyle = "#ffffff";
//         cloudCtx.translate(
//           Math.random() * cloudCanvas.width,
//           Math.random() * cloudCanvas.height
//         );
//         cloudCtx.rotate(Math.random() * Math.PI);
//         cloudCtx.beginPath();
//         cloudCtx.ellipse(
//           0,
//           0,
//           20 + Math.random() * 60,
//           8 + Math.random() * 22,
//           0,
//           0,
//           Math.PI * 2
//         );
//         cloudCtx.fill();
//         cloudCtx.restore();
//       }

//       const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
//       const clouds = new THREE.Mesh(
//         new THREE.SphereGeometry(1.75, 56, 56),
//         new THREE.MeshStandardMaterial({
//           map: cloudTexture,
//           transparent: true,
//           opacity: 0.4,
//           depthWrite: false,
//           roughness: 1,
//           metalness: 0,
//         })
//       );
//       earthGroup.add(clouds);

//       // Atmosphere
//       const atmosphere = new THREE.Mesh(
//         new THREE.SphereGeometry(1.92, 56, 56),
//         new THREE.MeshBasicMaterial({
//           color: 0x70c8ff,
//           transparent: true,
//           opacity: 0.16,
//           side: THREE.BackSide,
//         })
//       );
//       earthGroup.add(atmosphere);

//       // Orbit ring
//       const orbitRing = new THREE.Mesh(
//         new THREE.TorusGeometry(2.55, 0.02, 16, 180),
//         new THREE.MeshBasicMaterial({
//           color: 0x87d7ff,
//           transparent: true,
//           opacity: 0.8,
//         })
//       );
//       orbitRing.rotation.x = Math.PI / 2.5;
//       earthGroup.add(orbitRing);

//       // Moon
//       const moonPivot = new THREE.Group();
//       earthGroup.add(moonPivot);

//       const moon = new THREE.Mesh(
//         new THREE.SphereGeometry(0.34, 32, 32),
//         new THREE.MeshStandardMaterial({
//           color: "#d9dee8",
//           roughness: 1,
//           metalness: 0.02,
//           emissive: "#6f7685",
//           emissiveIntensity: 0.08,
//         })
//       );
//       moon.position.set(2.7, 0.35, 0.1);
//       moonPivot.add(moon);

//       const moonGlow = new THREE.Mesh(
//         new THREE.SphereGeometry(0.4, 20, 20),
//         new THREE.MeshBasicMaterial({
//           color: 0xe8f3ff,
//           transparent: true,
//           opacity: 0.12,
//           side: THREE.BackSide,
//         })
//       );
//       moon.add(moonGlow);

//       // =========================
//       // Controls
//       // =========================
//       controls = new OrbitControls(camera, renderer.domElement);
//       controls.enablePan = false;
//       controls.enableDamping = true;
//       controls.dampingFactor = 0.06;
//       controls.rotateSpeed = 0.7;
//       controls.zoomSpeed = 0.9;
//       controls.minDistance = 2.5;
//       controls.maxDistance = 12;
//       controls.target.set(0, 0.15, 0);

//       const handleZoomComplete = () => {
//         if (camera.position.distanceTo(controls.target) <= 3.15) {
//           safeComplete();
//         }
//       };

//       controls.addEventListener("change", handleZoomComplete);

//       // =========================
//       // Resize
//       // =========================
//       const applySize = () => {
//         if (!container) return;
//         const w = container.clientWidth || window.innerWidth;
//         const h = container.clientHeight || window.innerHeight;
//         if (!w || !h) return;

//         camera.aspect = w / h;
//         camera.updateProjectionMatrix();
//         renderer.setSize(w, h, false);
//       };

//       applySize();
//       window.addEventListener("resize", applySize);

//       if (typeof ResizeObserver !== "undefined") {
//         resizeObserver = new ResizeObserver(applySize);
//         resizeObserver.observe(container);
//       }

//       // =========================
//       // Animate
//       // =========================
//       const clock = new THREE.Clock();

//       const animate = () => {
//         if (disposed) return;
//         animationId = requestAnimationFrame(animate);

//         const elapsed = clock.getElapsedTime();

//         earth.rotation.y += 0.002;
//         clouds.rotation.y += 0.0026;
//         orbitRing.rotation.z += 0.001;
//         moonPivot.rotation.y += 0.01;

//         earthGroup.rotation.y = Math.sin(elapsed * 0.22) * 0.12;
//         earthGroup.rotation.x = Math.sin(elapsed * 0.16) * 0.05;
//         stars.rotation.y += 0.00015;

//         controls.update();
//         renderer.render(scene, camera);
//       };

//       animate();

//       return () => {
//         disposed = true;
//         cancelAnimationFrame(animationId);

//         window.removeEventListener("resize", applySize);
//         resizeObserver?.disconnect();
//         controls?.dispose();

//         starGeometry.dispose();
//         starMaterial.dispose();

//         earthGeometry.dispose();
//         earthMaterial.dispose();
//         earthTexture.dispose();

//         clouds.geometry.dispose();
//         clouds.material.dispose();
//         cloudTexture.dispose();

//         atmosphere.geometry.dispose();
//         atmosphere.material.dispose();

//         orbitRing.geometry.dispose();
//         orbitRing.material.dispose();

//         moon.geometry.dispose();
//         moon.material.dispose();
//         moonGlow.geometry.dispose();
//         moonGlow.material.dispose();

//         renderer?.dispose();

//         if (renderer?.domElement && container.contains(renderer.domElement)) {
//           container.removeChild(renderer.domElement);
//         }
//       };
//     } catch (error) {
//       console.error("AnimationLanding WebGL failed:", error);
//       setWebglReady(false);
//     }
//   }, [webglReady, onAnimationComplete]);

//   if (webglReady === null) {
//     return (
//       <div
//         style={{
//           position: "fixed",
//           inset: 0,
//           zIndex: 9999,
//           background:
//             "linear-gradient(180deg, #020611 0%, #050b18 100%)",
//         }}
//       />
//     );
//   }

//   if (webglReady === false) {
//     return <IntroFallback onEnter={onAnimationComplete} />;
//   }

//   return (
//     <div
//       className="intro-landing"
//       style={{
//         position: "fixed",
//         inset: 0,
//         zIndex: 9999,
//         background:
//           "radial-gradient(circle at 20% 20%, rgba(36,70,140,0.35), transparent 35%), radial-gradient(circle at 80% 30%, rgba(19,116,255,0.2), transparent 28%), linear-gradient(180deg, #020611 0%, #040a18 100%)",
//       }}
//     >
//       <div
//         ref={containerRef}
//         style={{
//           position: "absolute",
//           inset: 0,
//           width: "100%",
//           height: "100%",
//         }}
//       />

//       <div
//         style={{
//           position: "absolute",
//           left: "50%",
//           bottom: "32px",
//           transform: "translateX(-50%)",
//           color: "rgba(255,255,255,0.88)",
//           fontSize: "14px",
//           letterSpacing: "0.08em",
//           textTransform: "uppercase",
//           textAlign: "center",
//           pointerEvents: "none",
//           padding: "0 16px",
//         }}
//       >
//         Rotate the planet • Zoom in to enter the website
//       </div>
//     </div>
//   );
// }






























// "use client";

// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";
// import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// export default function AnimationLanding({ onAnimationComplete }) {
//   const containerRef = useRef(null);
//   const cleanupRef = useRef(null);

//   const [zoomStage, setZoomStage] = useState(0);
//   const [soundOn, setSoundOn] = useState(false);
//   const [showJapanReveal, setShowJapanReveal] = useState(false);

//   // audio refs
//   const audioCtxRef = useRef(null);
//   const gainNodeRef = useRef(null);
//   const oscillatorRef = useRef(null);
//   const audioStartedRef = useRef(false);

//   // skip handler ref
//   const skipHandlerRef = useRef(null);

//   // =========================================================
//   // AUDIO
//   // =========================================================
//   const startAmbientSound = async () => {
//     try {
//       if (audioStartedRef.current) return;

//       const AudioContext =
//         window.AudioContext || window.webkitAudioContext;
//       if (!AudioContext) return;

//       const audioCtx = new AudioContext();

//       if (audioCtx.state === "suspended") {
//         await audioCtx.resume();
//       }

//       const masterGain = audioCtx.createGain();
//       masterGain.gain.value = 0.03;
//       masterGain.connect(audioCtx.destination);

//       const osc1 = audioCtx.createOscillator();
//       const osc2 = audioCtx.createOscillator();
//       const osc3 = audioCtx.createOscillator();

//       const gain1 = audioCtx.createGain();
//       const gain2 = audioCtx.createGain();
//       const gain3 = audioCtx.createGain();

//       osc1.type = "sine";
//       osc2.type = "triangle";
//       osc3.type = "sine";

//       osc1.frequency.value = 72;
//       osc2.frequency.value = 108;
//       osc3.frequency.value = 144;

//       gain1.gain.value = 0.35;
//       gain2.gain.value = 0.18;
//       gain3.gain.value = 0.08;

//       osc1.connect(gain1);
//       osc2.connect(gain2);
//       osc3.connect(gain3);

//       gain1.connect(masterGain);
//       gain2.connect(masterGain);
//       gain3.connect(masterGain);

//       osc1.start();
//       osc2.start();
//       osc3.start();

//       oscillatorRef.current = [osc1, osc2, osc3];
//       gainNodeRef.current = masterGain;
//       audioCtxRef.current = audioCtx;
//       audioStartedRef.current = true;
//     } catch (err) {
//       console.warn("Audio init failed:", err);
//     }
//   };

//   const stopAmbientSound = () => {
//     try {
//       if (oscillatorRef.current) {
//         oscillatorRef.current.forEach((osc) => {
//           try {
//             osc.stop();
//             osc.disconnect();
//           } catch {}
//         });
//       }
//     } catch {}

//     try {
//       if (gainNodeRef.current) {
//         gainNodeRef.current.disconnect();
//       }
//     } catch {}

//     try {
//       if (
//         audioCtxRef.current &&
//         audioCtxRef.current.state !== "closed"
//       ) {
//         audioCtxRef.current.close();
//       }
//     } catch {}

//     oscillatorRef.current = null;
//     gainNodeRef.current = null;
//     audioCtxRef.current = null;
//     audioStartedRef.current = false;
//   };

//   // =========================================================
//   // MAIN 3D INTRO
//   // =========================================================
//   useEffect(() => {
//     if (!containerRef.current) return;

//     let mounted = true;
//     const container = containerRef.current;

//     let scene;
//     let camera;
//     let renderer;
//     let controls;
//     let animationId;
//     let autoTimer;
//     let finishTimer;
//     let resizeObserver;

//     // objects
//     let stars;
//     let nebula;
//     let earth;
//     let clouds;
//     let atmosphere;
//     let moonPivot;
//     let moon;
//     let markerGlow;
//     let pulseRing;
//     let markerGroup;

//     // geometry/material refs
//     let starGeometry;
//     let starMaterial;
//     let nebulaGeometry;
//     let nebulaMaterial;
//     let earthGeometry;
//     let earthMaterial;
//     let earthTexture;
//     let cloudGeometry;
//     let cloudMaterial;
//     let cloudTexture;
//     let atmosphereGeometry;
//     let atmosphereMaterial;
//     let moonGeometry;
//     let moonMaterial;
//     let moonTexture;
//     let markerGeometry;
//     let markerMaterial;
//     let glowGeometry;
//     let glowMaterial;
//     let ringGeometry;
//     let ringMaterial;
//     let spikeGeometry;
//     let spikeMaterial;

//     const initScene = () => {
//       try {
//         // -----------------------------------------------------
//         // WebGL support check
//         // -----------------------------------------------------
//         const testCanvas = document.createElement("canvas");
//         const gl =
//           testCanvas.getContext("webgl") ||
//           testCanvas.getContext("experimental-webgl");

//         if (!gl) {
//           console.warn("WebGL not supported. Skipping intro animation.");
//           onAnimationComplete?.();
//           return;
//         }

//         // =====================================================
//         // Scene / Camera / Renderer
//         // =====================================================
//         scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x02040a);
//         scene.fog = new THREE.FogExp2(0x030611, 0.00032);

//         camera = new THREE.PerspectiveCamera(52, 1, 0.1, 40000);
//         camera.position.set(0, 140, 2200);

//         renderer = new THREE.WebGLRenderer({
//           antialias: true,
//           alpha: false,
//           powerPreference: "high-performance",
//         });

//         renderer.outputColorSpace = THREE.SRGBColorSpace;
//         renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
//         container.appendChild(renderer.domElement);

//         // =====================================================
//         // Controls
//         // =====================================================
//         controls = new OrbitControls(camera, renderer.domElement);
//         controls.enablePan = false;
//         controls.enableRotate = true;
//         controls.enableZoom = true;
//         controls.rotateSpeed = 0.55;
//         controls.zoomSpeed = 0.9;
//         controls.dampingFactor = 0.06;
//         controls.enableDamping = true;
//         controls.autoRotate = true;
//         controls.autoRotateSpeed = 0.22;
//         controls.minDistance = 40;
//         controls.maxDistance = 2600;
//         controls.minPolarAngle = Math.PI * 0.22;
//         controls.maxPolarAngle = Math.PI * 0.78;

//         // =====================================================
//         // Lights
//         // =====================================================
//         const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
//         scene.add(ambientLight);

//         const sunLight = new THREE.PointLight(0xffffff, 2.2, 20000);
//         sunLight.position.set(950, 300, 900);
//         scene.add(sunLight);

//         const blueRim = new THREE.PointLight(0x65a8ff, 1.4, 9000);
//         blueRim.position.set(-500, -180, 600);
//         scene.add(blueRim);

//         const pinkFill = new THREE.PointLight(0xff6a8e, 0.7, 6000);
//         pinkFill.position.set(0, 300, -400);
//         scene.add(pinkFill);

//         // =====================================================
//         // Starfield
//         // =====================================================
//         starGeometry = new THREE.BufferGeometry();
//         const starCount = 8000;
//         const starPositions = new Float32Array(starCount * 3);

//         for (let i = 0; i < starCount; i++) {
//           const i3 = i * 3;
//           const radius = 2800 + Math.random() * 14000;
//           const theta = Math.random() * Math.PI * 2;
//           const phi = Math.acos(2 * Math.random() - 1);

//           starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
//           starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
//           starPositions[i3 + 2] = radius * Math.cos(phi);
//         }

//         starGeometry.setAttribute(
//           "position",
//           new THREE.BufferAttribute(starPositions, 3)
//         );

//         starMaterial = new THREE.PointsMaterial({
//           color: 0xffffff,
//           size: 1.6,
//           transparent: true,
//           opacity: 0.95,
//           sizeAttenuation: true,
//         });

//         stars = new THREE.Points(starGeometry, starMaterial);
//         scene.add(stars);

//         // =====================================================
//         // Nebula
//         // =====================================================
//         nebulaGeometry = new THREE.BufferGeometry();
//         const nebulaCount = 2500;
//         const nebulaPositions = new Float32Array(nebulaCount * 3);

//         for (let i = 0; i < nebulaCount * 3; i++) {
//           nebulaPositions[i] = (Math.random() - 0.5) * 18000;
//         }

//         nebulaGeometry.setAttribute(
//           "position",
//           new THREE.BufferAttribute(nebulaPositions, 3)
//         );

//         nebulaMaterial = new THREE.PointsMaterial({
//           color: 0x728cff,
//           size: 18,
//           transparent: true,
//           opacity: 0.06,
//           sizeAttenuation: true,
//         });

//         nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
//         scene.add(nebula);

//         // =====================================================
//         // Earth
//         // =====================================================
//         const earthRadius = 110;
//         earthGeometry = new THREE.SphereGeometry(earthRadius, 48, 48);

//         const earthCanvas = document.createElement("canvas");
//         earthCanvas.width = 1024;
//         earthCanvas.height = 512;
//         const earthCtx = earthCanvas.getContext("2d");

//         const oceanGrad = earthCtx.createLinearGradient(0, 0, 1024, 512);
//         oceanGrad.addColorStop(0, "#143c9c");
//         oceanGrad.addColorStop(0.3, "#1b56ca");
//         oceanGrad.addColorStop(0.65, "#0e3f98");
//         oceanGrad.addColorStop(1, "#072868");
//         earthCtx.fillStyle = oceanGrad;
//         earthCtx.fillRect(0, 0, 1024, 512);

//         for (let i = 0; i < 2500; i++) {
//           earthCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`;
//           earthCtx.fillRect(
//             Math.random() * 1024,
//             Math.random() * 512,
//             Math.random() * 2 + 1,
//             Math.random() * 2 + 1
//           );
//         }

//         const drawLand = (x, y, rx, ry, rot = 0, color = "#4ea55e") => {
//           earthCtx.save();
//           earthCtx.translate(x, y);
//           earthCtx.rotate(rot);
//           earthCtx.fillStyle = color;
//           earthCtx.beginPath();
//           earthCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
//           earthCtx.fill();
//           earthCtx.restore();
//         };

//         drawLand(150, 130, 90, 60, -0.25, "#4e9f58");
//         drawLand(175, 195, 40, 45, 0.2, "#4e9f58");
//         drawLand(235, 325, 45, 80, 0.18, "#4a9a55");
//         drawLand(505, 130, 48, 35, 0.1, "#5eaf62");
//         drawLand(530, 240, 60, 90, 0.08, "#519f5a");
//         drawLand(690, 150, 150, 75, 0.05, "#5cad61");
//         drawLand(750, 195, 60, 35, -0.1, "#5cad61");
//         drawLand(800, 155, 9, 20, -0.45, "#73c56f");
//         drawLand(812, 172, 6, 11, -0.35, "#73c56f");
//         drawLand(795, 380, 60, 35, 0.1, "#4c9f58");

//         earthTexture = new THREE.CanvasTexture(earthCanvas);
//         earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

//         earthMaterial = new THREE.MeshPhongMaterial({
//           map: earthTexture,
//           shininess: 24,
//           specular: 0x35558d,
//         });

//         earth = new THREE.Mesh(earthGeometry, earthMaterial);
//         scene.add(earth);

//         // =====================================================
//         // Clouds
//         // =====================================================
//         cloudGeometry = new THREE.SphereGeometry(earthRadius + 2.4, 48, 48);

//         const cloudCanvas = document.createElement("canvas");
//         cloudCanvas.width = 1024;
//         cloudCanvas.height = 512;
//         const cloudCtx = cloudCanvas.getContext("2d");

//         for (let i = 0; i < 160; i++) {
//           cloudCtx.save();
//           cloudCtx.globalAlpha = 0.04 + Math.random() * 0.07;
//           cloudCtx.fillStyle = "#ffffff";
//           cloudCtx.translate(Math.random() * 1024, Math.random() * 512);
//           cloudCtx.rotate(Math.random() * Math.PI);
//           cloudCtx.beginPath();
//           cloudCtx.ellipse(
//             0,
//             0,
//             20 + Math.random() * 60,
//             8 + Math.random() * 18,
//             0,
//             0,
//             Math.PI * 2
//           );
//           cloudCtx.fill();
//           cloudCtx.restore();
//         }

//         cloudTexture = new THREE.CanvasTexture(cloudCanvas);

//         cloudMaterial = new THREE.MeshPhongMaterial({
//           map: cloudTexture,
//           transparent: true,
//           opacity: 0.55,
//           depthWrite: false,
//         });

//         clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
//         earth.add(clouds);

//         // =====================================================
//         // Atmosphere
//         // =====================================================
//         atmosphereGeometry = new THREE.SphereGeometry(
//           earthRadius + 8,
//           48,
//           48
//         );

//         atmosphereMaterial = new THREE.MeshPhongMaterial({
//           color: 0x70c9ff,
//           transparent: true,
//           opacity: 0.14,
//           side: THREE.BackSide,
//           blending: THREE.AdditiveBlending,
//         });

//         atmosphere = new THREE.Mesh(
//           atmosphereGeometry,
//           atmosphereMaterial
//         );
//         earth.add(atmosphere);

//         // =====================================================
//         // Moon
//         // =====================================================
//         moonPivot = new THREE.Object3D();
//         scene.add(moonPivot);

//         moonGeometry = new THREE.SphereGeometry(30, 24, 24);

//         const moonCanvas = document.createElement("canvas");
//         moonCanvas.width = 256;
//         moonCanvas.height = 256;
//         const moonCtx = moonCanvas.getContext("2d");

//         moonCtx.fillStyle = "#a3aab7";
//         moonCtx.fillRect(0, 0, 256, 256);

//         for (let i = 0; i < 40; i++) {
//           moonCtx.fillStyle = i % 2 === 0 ? "#7e8797" : "#9199a8";
//           moonCtx.beginPath();
//           moonCtx.arc(
//             Math.random() * 256,
//             Math.random() * 256,
//             4 + Math.random() * 16,
//             0,
//             Math.PI * 2
//           );
//           moonCtx.fill();
//         }

//         moonTexture = new THREE.CanvasTexture(moonCanvas);

//         moonMaterial = new THREE.MeshPhongMaterial({
//           map: moonTexture,
//           shininess: 4,
//           specular: 0x222222,
//         });

//         moon = new THREE.Mesh(moonGeometry, moonMaterial);
//         moon.position.set(380, 120, -100);
//         moonPivot.add(moon);

//         // =====================================================
//         // Japan marker
//         // =====================================================
//         const latLonToVector3 = (lat, lon, radius) => {
//           const phi = (90 - lat) * (Math.PI / 180);
//           const theta = (lon + 180) * (Math.PI / 180);

//           return new THREE.Vector3(
//             -(radius * Math.sin(phi) * Math.cos(theta)),
//             radius * Math.cos(phi),
//             radius * Math.sin(phi) * Math.sin(theta)
//           );
//         };

//         const japanPos = latLonToVector3(36.2, 138.2, earthRadius + 1.5);

//         markerGroup = new THREE.Group();
//         earth.add(markerGroup);
//         markerGroup.position.copy(japanPos);

//         markerGeometry = new THREE.SphereGeometry(3.4, 16, 16);
//         markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff5c82 });
//         const japanMarker = new THREE.Mesh(markerGeometry, markerMaterial);
//         markerGroup.add(japanMarker);

//         glowGeometry = new THREE.SphereGeometry(8, 16, 16);
//         glowMaterial = new THREE.MeshBasicMaterial({
//           color: 0xff7d9a,
//           transparent: true,
//           opacity: 0.42,
//           blending: THREE.AdditiveBlending,
//         });
//         markerGlow = new THREE.Mesh(glowGeometry, glowMaterial);
//         markerGroup.add(markerGlow);

//         ringGeometry = new THREE.RingGeometry(8, 11, 32);
//         ringMaterial = new THREE.MeshBasicMaterial({
//           color: 0xff7f98,
//           transparent: true,
//           opacity: 0.75,
//           side: THREE.DoubleSide,
//         });
//         pulseRing = new THREE.Mesh(ringGeometry, ringMaterial);
//         pulseRing.rotateX(Math.PI / 2);
//         markerGroup.add(pulseRing);

//         spikeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 18, 8);
//         spikeMaterial = new THREE.MeshBasicMaterial({
//           color: 0xff9eb1,
//         });
//         const spike = new THREE.Mesh(spikeGeometry, spikeMaterial);
//         spike.position.y = 10;
//         markerGroup.add(spike);

//         // =====================================================
//         // Camera stage helpers
//         // =====================================================
//         const lookTarget = new THREE.Vector3(0, 0, 0);
//         const desiredTarget = new THREE.Vector3(0, 0, 0);
//         const desiredCameraPos = new THREE.Vector3(0, 120, 2200);

//         const getJapanWorldPos = () => {
//           const p = new THREE.Vector3();
//           markerGroup.getWorldPosition(p);
//           return p;
//         };

//         const stages = [
//           {
//             label: "Deep Space",
//             camera: new THREE.Vector3(0, 160, 2200),
//             targetType: "earth",
//             autoDelay: 2300,
//           },
//           {
//             label: "Earth in View",
//             camera: new THREE.Vector3(260, 120, 1050),
//             targetType: "earth",
//             autoDelay: 1800,
//           },
//           {
//             label: "Orbital Descent",
//             camera: new THREE.Vector3(200, 70, 420),
//             targetType: "earth",
//             autoDelay: 1800,
//           },
//           {
//             label: "Japan Lock",
//             camera: new THREE.Vector3(115, 35, 170),
//             targetType: "japan",
//             autoDelay: 1700,
//           },
//           {
//             label: "Entering Japan",
//             camera: new THREE.Vector3(55, 18, 72),
//             targetType: "japan",
//             autoDelay: 1300,
//           },
//         ];

//         let currentStage = 0;
//         let completed = false;
//         let introDone = false;
//         let userInteracted = false;
//         let lastWheelTime = 0;

//         const updateStageTargets = (stageIndex) => {
//           const stage = stages[stageIndex];
//           if (!stage) return;

//           desiredCameraPos.copy(stage.camera);

//           if (stage.targetType === "japan") {
//             desiredTarget.copy(getJapanWorldPos());
//           } else {
//             desiredTarget.set(0, 0, 0);
//           }

//           setZoomStage(stageIndex);
//         };

//         const completeIntro = () => {
//           if (introDone) return;
//           introDone = true;
//           setShowJapanReveal(true);

//           finishTimer = setTimeout(() => {
//             onAnimationComplete?.();
//           }, 1600);
//         };

//         const setStage = (stageIndex) => {
//           const clamped = Math.max(0, Math.min(stageIndex, stages.length - 1));
//           currentStage = clamped;
//           updateStageTargets(clamped);

//           if (clamped === stages.length - 1 && !completed) {
//             completed = true;
//             completeIntro();
//           } else if (clamped < stages.length - 1) {
//             completed = false;
//             setShowJapanReveal(false);
//           }
//         };

//         const scheduleAuto = () => {
//           clearTimeout(autoTimer);

//           if (userInteracted) return;
//           if (currentStage >= stages.length - 1) return;

//           autoTimer = setTimeout(() => {
//             if (!userInteracted && currentStage < stages.length - 1) {
//               setStage(currentStage + 1);
//               scheduleAuto();
//             }
//           }, stages[currentStage]?.autoDelay || 1800);
//         };

//         // =====================================================
//         // User interaction
//         // =====================================================
//         const handleWheel = (e) => {
//           e.preventDefault();

//           userInteracted = true;
//           controls.autoRotate = false;
//           clearTimeout(autoTimer);

//           const now = Date.now();
//           if (now - lastWheelTime < 180) return;
//           lastWheelTime = now;

//           if (e.deltaY > 0 && currentStage < stages.length - 1) {
//             setStage(currentStage + 1);
//           } else if (e.deltaY < 0 && currentStage > 0) {
//             clearTimeout(finishTimer);
//             introDone = false;
//             completed = false;
//             setShowJapanReveal(false);
//             setStage(currentStage - 1);
//           }
//         };

//         const handlePointerDown = async () => {
//           userInteracted = true;
//           controls.autoRotate = false;
//           clearTimeout(autoTimer);

//           if (soundOn && !audioStartedRef.current) {
//             await startAmbientSound();
//           }
//         };

//         const handleSkip = () => {
//           clearTimeout(autoTimer);
//           clearTimeout(finishTimer);
//           setStage(stages.length - 1);

//           setTimeout(() => {
//             onAnimationComplete?.();
//           }, 500);
//         };

//         skipHandlerRef.current = handleSkip;

//         renderer.domElement.addEventListener("wheel", handleWheel, {
//           passive: false,
//         });
//         renderer.domElement.addEventListener("pointerdown", handlePointerDown);

//         // =====================================================
//         // Resize
//         // =====================================================
//         const applySize = () => {
//           if (!renderer || !camera || !container) return false;

//           const width = container.clientWidth || window.innerWidth;
//           const height = container.clientHeight || window.innerHeight;

//           if (!width || !height) return false;

//           camera.aspect = width / height;
//           camera.updateProjectionMatrix();
//           renderer.setSize(width, height, false);
//           return true;
//         };

//         let attempts = 0;
//         const trySize = () => {
//           if (applySize() || attempts > 20) return;
//           attempts += 1;
//           requestAnimationFrame(trySize);
//         };
//         trySize();

//         if (typeof ResizeObserver !== "undefined") {
//           resizeObserver = new ResizeObserver(() => applySize());
//           resizeObserver.observe(container);
//         }

//         window.addEventListener("resize", applySize);

//         // =====================================================
//         // Initial stage
//         // =====================================================
//         updateStageTargets(0);
//         scheduleAuto();

//         // =====================================================
//         // Animate
//         // =====================================================
//         const tempTarget = new THREE.Vector3();

//         const animate = () => {
//           if (!mounted) return;
//           animationId = requestAnimationFrame(animate);

//           const time = performance.now() * 0.001;

//           earth.rotation.y += 0.00085;
//           clouds.rotation.y += 0.00125;
//           stars.rotation.y += 0.000025;
//           nebula.rotation.y += 0.000012;
//           moonPivot.rotation.y += 0.00055;
//           moon.rotation.y += 0.0006;

//           const pulse = 1 + Math.sin(time * 3.2) * 0.18;
//           markerGlow.scale.set(pulse, pulse, pulse);

//           const ringPulse = 1 + Math.sin(time * 2.4) * 0.25;
//           pulseRing.scale.set(ringPulse, ringPulse, ringPulse);
//           ringMaterial.opacity = 0.45 + (Math.sin(time * 2.4) + 1) * 0.16;

//           const cinematicYOffset = Math.sin(time * 0.6) * 3.5;

//           camera.position.x += (desiredCameraPos.x - camera.position.x) * 0.035;
//           camera.position.y +=
//             (desiredCameraPos.y + cinematicYOffset - camera.position.y) * 0.04;
//           camera.position.z += (desiredCameraPos.z - camera.position.z) * 0.04;

//           lookTarget.lerp(desiredTarget, 0.06);
//           controls.target.copy(lookTarget);
//           controls.update();

//           tempTarget.copy(controls.target);
//           camera.lookAt(tempTarget);

//           renderer.render(scene, camera);
//         };

//         animate();

//         // =====================================================
//         // Cleanup
//         // =====================================================
//         cleanupRef.current = () => {
//           mounted = false;

//           cancelAnimationFrame(animationId);
//           clearTimeout(autoTimer);
//           clearTimeout(finishTimer);

//           window.removeEventListener("resize", applySize);
//           resizeObserver?.disconnect();

//           if (renderer?.domElement) {
//             renderer.domElement.removeEventListener("wheel", handleWheel);
//             renderer.domElement.removeEventListener(
//               "pointerdown",
//               handlePointerDown
//             );
//           }

//           skipHandlerRef.current = null;

//           controls?.dispose();

//           starGeometry?.dispose();
//           starMaterial?.dispose();

//           nebulaGeometry?.dispose();
//           nebulaMaterial?.dispose();

//           earthGeometry?.dispose();
//           earthMaterial?.dispose();
//           earthTexture?.dispose();

//           cloudGeometry?.dispose();
//           cloudMaterial?.dispose();
//           cloudTexture?.dispose();

//           atmosphereGeometry?.dispose();
//           atmosphereMaterial?.dispose();

//           moonGeometry?.dispose();
//           moonMaterial?.dispose();
//           moonTexture?.dispose();

//           markerGeometry?.dispose();
//           markerMaterial?.dispose();

//           glowGeometry?.dispose();
//           glowMaterial?.dispose();

//           ringGeometry?.dispose();
//           ringMaterial?.dispose();

//           spikeGeometry?.dispose();
//           spikeMaterial?.dispose();

//           renderer?.dispose();

//           if (renderer?.domElement && container.contains(renderer.domElement)) {
//             container.removeChild(renderer.domElement);
//           }
//         };
//       } catch (err) {
//         console.error("AnimationLanding init error:", err);
//         onAnimationComplete?.();
//       }
//     };

//     initScene();

//     return () => {
//       mounted = false;
//       cleanupRef.current?.();
//       stopAmbientSound();
//     };
//   }, [onAnimationComplete, soundOn]);

//   // =========================================================
//   // SOUND TOGGLE EFFECT
//   // =========================================================
//   useEffect(() => {
//     if (!soundOn) {
//       stopAmbientSound();
//     }
//   }, [soundOn]);

//   const stageText = [
//     "Deep Space",
//     "Earth in View",
//     "Orbital Descent",
//     "Japan Lock",
//     "Entering Japan",
//   ];

//   return (
//     <div
//       ref={containerRef}
//       style={{
//         position: "fixed",
//         inset: 0,
//         width: "100vw",
//         height: "100vh",
//         zIndex: 9999,
//         overflow: "hidden",
//         background:
//           "radial-gradient(circle at top, #0b1224 0%, #060914 42%, #020308 100%)",
//         cursor: "grab",
//       }}
//     >
//       {/* vignette overlay */}
//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           pointerEvents: "none",
//           background:
//             "radial-gradient(circle at center, transparent 45%, rgba(0,0,0,0.24) 100%)",
//           zIndex: 2,
//         }}
//       />

//       {/* top panel */}
//       <div
//         style={{
//           position: "absolute",
//           top: 24,
//           left: "50%",
//           transform: "translateX(-50%)",
//           zIndex: 20,
//           width: "min(1100px, calc(100% - 24px))",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "flex-start",
//           gap: 16,
//           flexWrap: "wrap",
//           pointerEvents: "none",
//         }}
//       >
//         {/* left title */}
//         <div
//           style={{
//             pointerEvents: "auto",
//             padding: "18px 22px",
//             borderRadius: 22,
//             background: "rgba(10, 14, 28, 0.42)",
//             border: "1px solid rgba(255,255,255,0.12)",
//             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//             backdropFilter: "blur(14px)",
//             maxWidth: 760,
//           }}
//         >
//           <div
//             style={{
//               display: "inline-flex",
//               alignItems: "center",
//               gap: 10,
//               padding: "8px 14px",
//               borderRadius: 999,
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.08)",
//               color: "rgba(255,255,255,0.76)",
//               fontSize: "0.78rem",
//               letterSpacing: "0.14em",
//               textTransform: "uppercase",
//               marginBottom: 14,
//             }}
//           >
//             Japan Dream Experience
//           </div>

//           <h1
//             style={{
//               margin: 0,
//               fontSize: "clamp(2.1rem, 5vw, 4.5rem)",
//               lineHeight: 1.02,
//               fontWeight: 800,
//               color: "#fff",
//               letterSpacing: "-0.03em",
//               textShadow: "0 12px 40px rgba(0,0,0,0.42)",
//             }}
//           >
//             Journey to Japan
//           </h1>

//           <p
//             style={{
//               margin: "14px 0 0",
//               color: "rgba(255,255,255,0.72)",
//               fontSize: "clamp(0.95rem, 1.6vw, 1.08rem)",
//               lineHeight: 1.6,
//               maxWidth: 720,
//             }}
//           >
//             Cinematic orbital entry into Japan with auto zoom, mouse drag
//             rotation, wheel stage control, moon orbit, cloud layer and premium
//             HUD styling.
//           </p>
//         </div>

//         {/* right controls */}
//         <div
//           style={{
//             pointerEvents: "auto",
//             minWidth: 250,
//             padding: "16px",
//             borderRadius: 20,
//             background: "rgba(10, 14, 28, 0.42)",
//             border: "1px solid rgba(255,255,255,0.12)",
//             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//             backdropFilter: "blur(14px)",
//             color: "#fff",
//           }}
//         >
//           <div
//             style={{
//               fontSize: "0.76rem",
//               letterSpacing: "0.14em",
//               textTransform: "uppercase",
//               color: "rgba(255,255,255,0.55)",
//               marginBottom: 12,
//             }}
//           >
//             Controls
//           </div>

//           <div
//             style={{
//               display: "grid",
//               gap: 10,
//               fontSize: "0.95rem",
//               color: "rgba(255,255,255,0.82)",
//               marginBottom: 16,
//             }}
//           >
//             <div>• Drag to rotate</div>
//             <div>• Mouse wheel to move zoom stages</div>
//             <div>• Auto cinematic descent</div>
//           </div>

//           <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
//             <button
//               onClick={async () => {
//                 const next = !soundOn;
//                 setSoundOn(next);

//                 if (next) {
//                   await startAmbientSound();
//                 } else {
//                   stopAmbientSound();
//                 }
//               }}
//               style={glassButtonStyle}
//             >
//               {soundOn ? "Sound: ON" : "Sound: OFF"}
//             </button>

//             <button
//               onClick={() => {
//                 if (skipHandlerRef.current) {
//                   skipHandlerRef.current();
//                 }
//               }}
//               style={{
//                 ...glassButtonStyle,
//                 background:
//                   "linear-gradient(135deg, rgba(88,125,255,0.35), rgba(255,96,140,0.28))",
//                 border: "1px solid rgba(255,255,255,0.16)",
//               }}
//             >
//               Skip Intro
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* left bottom status */}
//       <div
//         style={{
//           position: "absolute",
//           left: 24,
//           bottom: 24,
//           zIndex: 20,
//           width: "min(300px, calc(100vw - 48px))",
//           padding: "18px 18px 16px",
//           borderRadius: 22,
//           background: "rgba(10, 14, 28, 0.42)",
//           border: "1px solid rgba(255,255,255,0.12)",
//           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//           backdropFilter: "blur(14px)",
//           color: "#fff",
//         }}
//       >
//         <div
//           style={{
//             fontSize: "0.75rem",
//             letterSpacing: "0.14em",
//             textTransform: "uppercase",
//             color: "rgba(255,255,255,0.55)",
//             marginBottom: 12,
//           }}
//         >
//           Flight Status
//         </div>

//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns: "1fr 1fr",
//             gap: 10,
//             marginBottom: 14,
//           }}
//         >
//           <Stat label="Target" value="Japan" />
//           <Stat label="Mode" value="Cinematic" />
//           <Stat label="Orbit" value="Active" />
//           <Stat label="Marker" value="Locked" />
//         </div>

//         <div
//           style={{
//             fontSize: "0.78rem",
//             color: "rgba(255,255,255,0.6)",
//             lineHeight: 1.6,
//           }}
//         >
//           Premium orbital intro sequence with guided approach, target locking,
//           Earth cloud layer and atmospheric reveal.
//         </div>
//       </div>

//       {/* bottom center stage tracker */}
//       <div
//         style={{
//           position: "absolute",
//           bottom: 24,
//           left: "50%",
//           transform: "translateX(-50%)",
//           zIndex: 20,
//           minWidth: "min(520px, calc(100vw - 48px))",
//           maxWidth: "calc(100vw - 48px)",
//           padding: "18px 22px",
//           borderRadius: 22,
//           background: "rgba(10, 14, 28, 0.42)",
//           border: "1px solid rgba(255,255,255,0.12)",
//           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//           backdropFilter: "blur(14px)",
//           color: "#fff",
//           textAlign: "center",
//         }}
//       >
//         <div
//           style={{
//             fontSize: "0.76rem",
//             letterSpacing: "0.14em",
//             textTransform: "uppercase",
//             color: "rgba(255,255,255,0.55)",
//             marginBottom: 8,
//           }}
//         >
//           Current Stage
//         </div>

//         <div
//           style={{
//             fontSize: "clamp(1rem, 2vw, 1.25rem)",
//             fontWeight: 700,
//             marginBottom: 14,
//           }}
//         >
//           {stageText[zoomStage]}
//         </div>

//         <div
//           style={{
//             height: 6,
//             borderRadius: 999,
//             background: "rgba(255,255,255,0.08)",
//             overflow: "hidden",
//             marginBottom: 12,
//           }}
//         >
//           <div
//             style={{
//               width: `${((zoomStage + 1) / stageText.length) * 100}%`,
//               height: "100%",
//               borderRadius: 999,
//               background:
//                 "linear-gradient(90deg, #5ea3ff 0%, #7b8cff 42%, #ff6f8f 100%)",
//               boxShadow: "0 0 24px rgba(123,140,255,0.35)",
//               transition: "width 0.5s ease",
//             }}
//           />
//         </div>

//         <div
//           style={{
//             display: "flex",
//             justifyContent: "center",
//             gap: 10,
//             flexWrap: "wrap",
//             fontSize: "0.88rem",
//             color: "rgba(255,255,255,0.7)",
//           }}
//         >
//           <span>Auto Zoom</span>
//           <span>•</span>
//           <span>Wheel Control</span>
//           <span>•</span>
//           <span>Drag Rotate</span>
//         </div>
//       </div>

//       {/* JAPAN reveal */}
//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           zIndex: 18,
//           pointerEvents: "none",
//           opacity: showJapanReveal ? 1 : 0,
//           transform: showJapanReveal ? "scale(1)" : "scale(0.94)",
//           transition: "all 900ms ease",
//         }}
//       >
//         <div
//           style={{
//             textAlign: "center",
//             padding: "24px 30px",
//             borderRadius: 28,
//             background: "rgba(10, 14, 28, 0.24)",
//             backdropFilter: "blur(8px)",
//           }}
//         >
//           <div
//             style={{
//               fontSize: "0.88rem",
//               letterSpacing: "0.18em",
//               textTransform: "uppercase",
//               color: "rgba(255,255,255,0.7)",
//               marginBottom: 12,
//             }}
//           >
//             Destination Locked
//           </div>

//           <div
//             style={{
//               fontSize: "clamp(2.8rem, 8vw, 6rem)",
//               fontWeight: 900,
//               letterSpacing: "-0.05em",
//               color: "#ffffff",
//               textShadow:
//                 "0 0 18px rgba(255,255,255,0.2), 0 0 40px rgba(88,125,255,0.22), 0 0 60px rgba(255,96,140,0.18)",
//             }}
//           >
//             JAPAN
//           </div>

//           <div
//             style={{
//               marginTop: 10,
//               fontSize: "1rem",
//               color: "rgba(255,255,255,0.72)",
//             }}
//           >
//             Entering dream trajectory...
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function Stat({ label, value }) {
//   return (
//     <div
//       style={{
//         padding: "12px 12px",
//         borderRadius: 16,
//         background: "rgba(255,255,255,0.04)",
//         border: "1px solid rgba(255,255,255,0.08)",
//       }}
//     >
//       <div
//         style={{
//           fontSize: "0.72rem",
//           letterSpacing: "0.12em",
//           textTransform: "uppercase",
//           color: "rgba(255,255,255,0.52)",
//           marginBottom: 6,
//         }}
//       >
//         {label}
//       </div>
//       <div
//         style={{
//           fontSize: "1rem",
//           fontWeight: 700,
//           color: "#fff",
//         }}
//       >
//         {value}
//       </div>
//     </div>
//   );
// }

// const glassButtonStyle = {
//   appearance: "none",
//   border: "1px solid rgba(255,255,255,0.12)",
//   background: "rgba(255,255,255,0.06)",
//   color: "#fff",
//   padding: "10px 14px",
//   borderRadius: 14,
//   fontSize: "0.92rem",
//   fontWeight: 600,
//   cursor: "pointer",
//   transition: "all 0.25s ease",
//   backdropFilter: "blur(8px)",
// };























































// // "use client";

// // import { useEffect, useRef, useState } from "react";

// // export default function AnimationLanding({ onAnimationComplete }) {
// //   const containerRef = useRef(null);
// //   const cleanupRef = useRef(null);

// //   const [zoomStage, setZoomStage] = useState(0);
// //   const [soundOn, setSoundOn] = useState(false);
// //   const [showJapanReveal, setShowJapanReveal] = useState(false);
// //   const [isSkipping, setIsSkipping] = useState(false);

// //   useEffect(() => {
// //     let mounted = true;

// //     const loadScript = (src) =>
// //       new Promise((resolve, reject) => {
// //         const existing = document.querySelector(`script[src="${src}"]`);
// //         if (existing) {
// //           if (existing.dataset.loaded === "true") return resolve();
// //           existing.addEventListener("load", resolve, { once: true });
// //           existing.addEventListener("error", reject, { once: true });
// //           return;
// //         }

// //         const script = document.createElement("script");
// //         script.src = src;
// //         script.async = false;
// //         script.onload = () => {
// //           script.dataset.loaded = "true";
// //           resolve();
// //         };
// //         script.onerror = reject;
// //         document.head.appendChild(script);
// //       });

// //     const initScene = async () => {
// //       try {
// //         // Three.js + OrbitControls
// //         if (!window.THREE) {
// //           await loadScript(
// //             "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"
// //           );
// //         }

// //         if (!window.THREE?.OrbitControls) {
// //           await loadScript(
// //             "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"
// //           );
// //         }

// //         if (!mounted || !containerRef.current) return;

// //         const THREE = window.THREE;
// //         const OrbitControls = THREE.OrbitControls;
// //         const container = containerRef.current;

// //         // =========================================================
// //         // Scene / Camera / Renderer
// //         // =========================================================
// //         const scene = new THREE.Scene();
// //         scene.background = new THREE.Color(0x02040a);
// //         scene.fog = new THREE.FogExp2(0x030611, 0.00032);

// //         const camera = new THREE.PerspectiveCamera(
// //           52,
// //           window.innerWidth / window.innerHeight,
// //           0.1,
// //           40000
// //         );

// //         camera.position.set(0, 140, 2200);

// //         const renderer = new THREE.WebGLRenderer({
// //           antialias: true,
// //           alpha: false,
// //           powerPreference: "high-performance",
// //         });
// //         renderer.setSize(window.innerWidth, window.innerHeight);
// //         renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
// //         renderer.outputEncoding = THREE.sRGBEncoding;
// //         renderer.shadowMap.enabled = false;
// //         container.appendChild(renderer.domElement);

// //         // =========================================================
// //         // Audio
// //         // =========================================================
// //         let audioCtx = null;
// //         let gainNode = null;
// //         let oscillator = null;
// //         let audioStarted = false;

// //         const startAmbientSound = () => {
// //           try {
// //             if (audioStarted) return;
// //             audioStarted = true;

// //             const AudioContext =
// //               window.AudioContext || window.webkitAudioContext;
// //             if (!AudioContext) return;

// //             audioCtx = new AudioContext();
// //             oscillator = audioCtx.createOscillator();
// //             gainNode = audioCtx.createGain();

// //             oscillator.type = "sine";
// //             oscillator.frequency.value = 72;
// //             gainNode.gain.value = 0.015;

// //             oscillator.connect(gainNode);
// //             gainNode.connect(audioCtx.destination);
// //             oscillator.start();
// //           } catch (e) {
// //             console.warn("Audio init failed:", e);
// //           }
// //         };

// //         const stopAmbientSound = () => {
// //           try {
// //             if (oscillator) {
// //               oscillator.stop();
// //               oscillator.disconnect();
// //             }
// //           } catch {}
// //           oscillator = null;

// //           try {
// //             if (gainNode) gainNode.disconnect();
// //           } catch {}
// //           gainNode = null;

// //           if (audioCtx && audioCtx.state !== "closed") {
// //             audioCtx.close();
// //           }
// //           audioCtx = null;
// //           audioStarted = false;
// //         };

// //         // =========================================================
// //         // Controls
// //         // =========================================================
// //         const controls = new OrbitControls(camera, renderer.domElement);
// //         controls.enablePan = false;
// //         controls.enableRotate = true;
// //         controls.enableZoom = true;
// //         controls.rotateSpeed = 0.55;
// //         controls.zoomSpeed = 0.9;
// //         controls.dampingFactor = 0.06;
// //         controls.enableDamping = true;
// //         controls.autoRotate = true;
// //         controls.autoRotateSpeed = 0.22;
// //         controls.minDistance = 40;
// //         controls.maxDistance = 2600;
// //         controls.minPolarAngle = Math.PI * 0.22;
// //         controls.maxPolarAngle = Math.PI * 0.78;

// //         // =========================================================
// //         // Lights
// //         // =========================================================
// //         const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
// //         scene.add(ambientLight);

// //         const sunLight = new THREE.PointLight(0xffffff, 2.5, 20000);
// //         sunLight.position.set(950, 300, 900);
// //         scene.add(sunLight);

// //         const blueRim = new THREE.PointLight(0x65a8ff, 1.7, 9000);
// //         blueRim.position.set(-500, -180, 600);
// //         scene.add(blueRim);

// //         const pinkFill = new THREE.PointLight(0xff6a8e, 0.8, 6000);
// //         pinkFill.position.set(0, 300, -400);
// //         scene.add(pinkFill);

// //         // =========================================================
// //         // Starfield
// //         // =========================================================
// //         const starGeometry = new THREE.BufferGeometry();
// //         const starCount = 26000;
// //         const starPositions = new Float32Array(starCount * 3);

// //         for (let i = 0; i < starCount; i++) {
// //           const i3 = i * 3;
// //           const radius = 2800 + Math.random() * 14000;
// //           const theta = Math.random() * Math.PI * 2;
// //           const phi = Math.acos(2 * Math.random() - 1);

// //           starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
// //           starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
// //           starPositions[i3 + 2] = radius * Math.cos(phi);
// //         }

// //         starGeometry.setAttribute(
// //           "position",
// //           new THREE.BufferAttribute(starPositions, 3)
// //         );

// //         const starMaterial = new THREE.PointsMaterial({
// //           color: 0xffffff,
// //           size: 1.9,
// //           transparent: true,
// //           opacity: 0.95,
// //           sizeAttenuation: true,
// //         });

// //         const stars = new THREE.Points(starGeometry, starMaterial);
// //         scene.add(stars);

// //         // =========================================================
// //         // Deep glow particles / nebula
// //         // =========================================================
// //         const nebulaGeometry = new THREE.BufferGeometry();
// //         const nebulaCount = 9000;
// //         const nebulaPositions = new Float32Array(nebulaCount * 3);

// //         for (let i = 0; i < nebulaCount * 3; i++) {
// //           nebulaPositions[i] = (Math.random() - 0.5) * 18000;
// //         }

// //         nebulaGeometry.setAttribute(
// //           "position",
// //           new THREE.BufferAttribute(nebulaPositions, 3)
// //         );

// //         const nebulaMaterial = new THREE.PointsMaterial({
// //           color: 0x728cff,
// //           size: 22,
// //           transparent: true,
// //           opacity: 0.07,
// //           sizeAttenuation: true,
// //         });

// //         const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
// //         scene.add(nebula);

// //         // =========================================================
// //         // Earth texture via canvas
// //         // =========================================================
// //         const earthRadius = 110;
// //         const earthGeometry = new THREE.SphereGeometry(earthRadius, 96, 96);

// //         const earthCanvas = document.createElement("canvas");
// //         earthCanvas.width = 2048;
// //         earthCanvas.height = 1024;
// //         const earthCtx = earthCanvas.getContext("2d");

// //         // ocean gradient
// //         const oceanGrad = earthCtx.createLinearGradient(0, 0, 2048, 1024);
// //         oceanGrad.addColorStop(0, "#143c9c");
// //         oceanGrad.addColorStop(0.3, "#1b56ca");
// //         oceanGrad.addColorStop(0.65, "#0e3f98");
// //         oceanGrad.addColorStop(1, "#072868");
// //         earthCtx.fillStyle = oceanGrad;
// //         earthCtx.fillRect(0, 0, 2048, 1024);

// //         // subtle ocean noise
// //         for (let i = 0; i < 5000; i++) {
// //           earthCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`;
// //           earthCtx.fillRect(
// //             Math.random() * 2048,
// //             Math.random() * 1024,
// //             Math.random() * 3 + 1,
// //             Math.random() * 3 + 1
// //           );
// //         }

// //         // land helper
// //         const drawLand = (x, y, rx, ry, rot = 0, color = "#4ea55e") => {
// //           earthCtx.save();
// //           earthCtx.translate(x, y);
// //           earthCtx.rotate(rot);
// //           earthCtx.fillStyle = color;
// //           earthCtx.beginPath();
// //           earthCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
// //           earthCtx.fill();
// //           earthCtx.restore();
// //         };

// //         // rough continent distribution
// //         // North America
// //         drawLand(300, 260, 180, 120, -0.25, "#4e9f58");
// //         drawLand(350, 390, 80, 90, 0.2, "#4e9f58");

// //         // South America
// //         drawLand(470, 650, 90, 160, 0.18, "#4a9a55");

// //         // Europe / Africa
// //         drawLand(1010, 260, 95, 70, 0.1, "#5eaf62");
// //         drawLand(1060, 480, 120, 180, 0.08, "#519f5a");

// //         // Asia
// //         drawLand(1380, 300, 300, 150, 0.05, "#5cad61");
// //         drawLand(1500, 390, 120, 70, -0.1, "#5cad61");

// //         // Japan islands area
// //         drawLand(1595, 310, 18, 40, -0.45, "#73c56f");
// //         drawLand(1622, 345, 12, 22, -0.35, "#73c56f");

// //         // Australia
// //         drawLand(1590, 760, 120, 70, 0.1, "#4c9f58");

// //         // land highlights
// //         for (let i = 0; i < 450; i++) {
// //           earthCtx.fillStyle = "rgba(255,255,255,0.03)";
// //           earthCtx.beginPath();
// //           earthCtx.arc(
// //             Math.random() * 2048,
// //             Math.random() * 1024,
// //             Math.random() * 10 + 2,
// //             0,
// //             Math.PI * 2
// //           );
// //           earthCtx.fill();
// //         }

// //         const earthTexture = new THREE.CanvasTexture(earthCanvas);
// //         earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

// //         const earthMaterial = new THREE.MeshPhongMaterial({
// //           map: earthTexture,
// //           shininess: 24,
// //           specular: 0x35558d,
// //         });

// //         const earth = new THREE.Mesh(earthGeometry, earthMaterial);
// //         scene.add(earth);

// //         // =========================================================
// //         // Cloud layer
// //         // =========================================================
// //         const cloudGeometry = new THREE.SphereGeometry(earthRadius + 2.4, 96, 96);

// //         const cloudCanvas = document.createElement("canvas");
// //         cloudCanvas.width = 2048;
// //         cloudCanvas.height = 1024;
// //         const cloudCtx = cloudCanvas.getContext("2d");
// //         cloudCtx.clearRect(0, 0, 2048, 1024);

// //         for (let i = 0; i < 280; i++) {
// //           cloudCtx.save();
// //           cloudCtx.globalAlpha = 0.04 + Math.random() * 0.07;
// //           cloudCtx.fillStyle = "#ffffff";
// //           cloudCtx.translate(Math.random() * 2048, Math.random() * 1024);
// //           cloudCtx.rotate(Math.random() * Math.PI);
// //           cloudCtx.beginPath();
// //           cloudCtx.ellipse(
// //             0,
// //             0,
// //             40 + Math.random() * 120,
// //             10 + Math.random() * 34,
// //             0,
// //             0,
// //             Math.PI * 2
// //           );
// //           cloudCtx.fill();
// //           cloudCtx.restore();
// //         }

// //         const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
// //         const cloudMaterial = new THREE.MeshPhongMaterial({
// //           map: cloudTexture,
// //           transparent: true,
// //           opacity: 0.55,
// //           depthWrite: false,
// //         });

// //         const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
// //         earth.add(clouds);

// //         // =========================================================
// //         // Atmosphere glow
// //         // =========================================================
// //         const atmosphereGeometry = new THREE.SphereGeometry(
// //           earthRadius + 8,
// //           96,
// //           96
// //         );
// //         const atmosphereMaterial = new THREE.MeshPhongMaterial({
// //           color: 0x70c9ff,
// //           transparent: true,
// //           opacity: 0.14,
// //           side: THREE.BackSide,
// //           blending: THREE.AdditiveBlending,
// //         });

// //         const atmosphere = new THREE.Mesh(
// //           atmosphereGeometry,
// //           atmosphereMaterial
// //         );
// //         earth.add(atmosphere);

// //         // =========================================================
// //         // Moon + orbit
// //         // =========================================================
// //         const moonPivot = new THREE.Object3D();
// //         scene.add(moonPivot);

// //         const moonGeometry = new THREE.SphereGeometry(30, 48, 48);
// //         const moonCanvas = document.createElement("canvas");
// //         moonCanvas.width = 512;
// //         moonCanvas.height = 512;
// //         const moonCtx = moonCanvas.getContext("2d");

// //         moonCtx.fillStyle = "#a3aab7";
// //         moonCtx.fillRect(0, 0, 512, 512);

// //         for (let i = 0; i < 80; i++) {
// //           moonCtx.fillStyle = i % 2 === 0 ? "#7e8797" : "#9199a8";
// //           moonCtx.beginPath();
// //           moonCtx.arc(
// //             Math.random() * 512,
// //             Math.random() * 512,
// //             8 + Math.random() * 30,
// //             0,
// //             Math.PI * 2
// //           );
// //           moonCtx.fill();
// //         }

// //         const moonTexture = new THREE.CanvasTexture(moonCanvas);
// //         const moonMaterial = new THREE.MeshPhongMaterial({
// //           map: moonTexture,
// //           shininess: 4,
// //           specular: 0x222222,
// //         });

// //         const moon = new THREE.Mesh(moonGeometry, moonMaterial);
// //         moon.position.set(380, 120, -100);
// //         moonPivot.add(moon);

// //         // =========================================================
// //         // Japan marker
// //         // =========================================================
// //         const latLonToVector3 = (lat, lon, radius) => {
// //           const phi = (90 - lat) * (Math.PI / 180);
// //           const theta = (lon + 180) * (Math.PI / 180);

// //           return new THREE.Vector3(
// //             -(radius * Math.sin(phi) * Math.cos(theta)),
// //             radius * Math.cos(phi),
// //             radius * Math.sin(phi) * Math.sin(theta)
// //           );
// //         };

// //         // slightly adjusted so it visually lands near Japan area in our custom texture
// //         const japanPos = latLonToVector3(36.2, 138.2, earthRadius + 1.5);

// //         const markerGroup = new THREE.Group();
// //         earth.add(markerGroup);
// //         markerGroup.position.copy(japanPos);

// //         const markerGeometry = new THREE.SphereGeometry(3.4, 20, 20);
// //         const markerMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff5c82,
// //         });
// //         const japanMarker = new THREE.Mesh(markerGeometry, markerMaterial);
// //         markerGroup.add(japanMarker);

// //         const glowGeometry = new THREE.SphereGeometry(8, 20, 20);
// //         const glowMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff7d9a,
// //           transparent: true,
// //           opacity: 0.42,
// //           blending: THREE.AdditiveBlending,
// //         });
// //         const markerGlow = new THREE.Mesh(glowGeometry, glowMaterial);
// //         markerGroup.add(markerGlow);

// //         // pulse ring
// //         const ringGeometry = new THREE.RingGeometry(8, 11, 48);
// //         const ringMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff7f98,
// //           transparent: true,
// //           opacity: 0.75,
// //           side: THREE.DoubleSide,
// //         });
// //         const pulseRing = new THREE.Mesh(ringGeometry, ringMaterial);
// //         pulseRing.position.set(0, 0, 0);
// //         pulseRing.lookAt(new THREE.Vector3(0, 0, 0));
// //         pulseRing.rotateX(Math.PI / 2);
// //         markerGroup.add(pulseRing);

// //         // line spike
// //         const spikeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 18, 10);
// //         const spikeMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff9eb1,
// //         });
// //         const spike = new THREE.Mesh(spikeGeometry, spikeMaterial);
// //         spike.position.y = 10;
// //         markerGroup.add(spike);

// //         // =========================================================
// //         // Camera target helpers
// //         // =========================================================
// //         const lookTarget = new THREE.Vector3(0, 0, 0);
// //         const desiredTarget = new THREE.Vector3(0, 0, 0);
// //         const desiredCameraPos = new THREE.Vector3(0, 120, 2200);

// //         // World position of Japan marker
// //         const getJapanWorldPos = () => {
// //           const p = new THREE.Vector3();
// //           markerGroup.getWorldPosition(p);
// //           return p;
// //         };

// //         // =========================================================
// //         // Stages
// //         // =========================================================
// //         const stages = [
// //           {
// //             label: "Deep Space",
// //             camera: new THREE.Vector3(0, 160, 2200),
// //             targetType: "earth",
// //             autoDelay: 2300,
// //           },
// //           {
// //             label: "Earth in View",
// //             camera: new THREE.Vector3(260, 120, 1050),
// //             targetType: "earth",
// //             autoDelay: 1800,
// //           },
// //           {
// //             label: "Orbital Descent",
// //             camera: new THREE.Vector3(200, 70, 420),
// //             targetType: "earth",
// //             autoDelay: 1800,
// //           },
// //           {
// //             label: "Japan Lock",
// //             camera: new THREE.Vector3(115, 35, 170),
// //             targetType: "japan",
// //             autoDelay: 1700,
// //           },
// //           {
// //             label: "Entering Japan",
// //             camera: new THREE.Vector3(55, 18, 72),
// //             targetType: "japan",
// //             autoDelay: 1300,
// //           },
// //         ];

// //         let currentStage = 0;
// //         let autoTimer = null;
// //         let finishTimer = null;
// //         let animationId = null;
// //         let completed = false;
// //         let lastWheelTime = 0;
// //         let userInteracted = false;
// //         let introDone = false;

// //         const updateStageTargets = (stageIndex) => {
// //           const stage = stages[stageIndex];
// //           if (!stage) return;

// //           desiredCameraPos.copy(stage.camera);

// //           if (stage.targetType === "japan") {
// //             desiredTarget.copy(getJapanWorldPos());
// //           } else {
// //             desiredTarget.set(0, 0, 0);
// //           }

// //           setZoomStage(stageIndex);
// //         };

// //         const completeIntro = () => {
// //           if (introDone) return;
// //           introDone = true;
// //           setShowJapanReveal(true);

// //           finishTimer = setTimeout(() => {
// //             onAnimationComplete?.();
// //           }, 1600);
// //         };

// //         const setStage = (stageIndex) => {
// //           const clamped = Math.max(0, Math.min(stageIndex, stages.length - 1));
// //           currentStage = clamped;
// //           updateStageTargets(clamped);

// //           if (clamped === stages.length - 1 && !completed) {
// //             completed = true;
// //             completeIntro();
// //           } else if (clamped < stages.length - 1) {
// //             completed = false;
// //             setShowJapanReveal(false);
// //           }
// //         };

// //         const scheduleAuto = () => {
// //           clearTimeout(autoTimer);

// //           if (userInteracted) return;
// //           if (currentStage >= stages.length - 1) return;

// //           autoTimer = setTimeout(() => {
// //             if (!userInteracted && currentStage < stages.length - 1) {
// //               setStage(currentStage + 1);
// //               scheduleAuto();
// //             }
// //           }, stages[currentStage]?.autoDelay || 1800);
// //         };

// //         // =========================================================
// //         // User interaction
// //         // =========================================================
// //         const handleWheel = (e) => {
// //           e.preventDefault();

// //           userInteracted = true;
// //           controls.autoRotate = false;
// //           clearTimeout(autoTimer);

// //           const now = Date.now();
// //           if (now - lastWheelTime < 180) return;
// //           lastWheelTime = now;

// //           if (e.deltaY > 0 && currentStage < stages.length - 1) {
// //             setStage(currentStage + 1);
// //           } else if (e.deltaY < 0 && currentStage > 0) {
// //             clearTimeout(finishTimer);
// //             introDone = false;
// //             completed = false;
// //             setShowJapanReveal(false);
// //             setStage(currentStage - 1);
// //           }
// //         };

// //         const handlePointerDown = () => {
// //           userInteracted = true;
// //           controls.autoRotate = false;
// //           clearTimeout(autoTimer);
// //         };

// //         const handleSkip = () => {
// //           if (isSkipping) return;
// //           setIsSkipping(true);
// //           clearTimeout(autoTimer);
// //           clearTimeout(finishTimer);
// //           setStage(stages.length - 1);

// //           setTimeout(() => {
// //             onAnimationComplete?.();
// //           }, 500);
// //         };

// //         // expose skip to button
// //         window.__JAPAN_DREAM_SKIP_INTRO__ = handleSkip;

// //         renderer.domElement.addEventListener("wheel", handleWheel, {
// //           passive: false,
// //         });
// //         renderer.domElement.addEventListener("pointerdown", handlePointerDown);

// //         // =========================================================
// //         // Resize
// //         // =========================================================
// //         const handleResize = () => {
// //           camera.aspect = window.innerWidth / window.innerHeight;
// //           camera.updateProjectionMatrix();
// //           renderer.setSize(window.innerWidth, window.innerHeight);
// //         };
// //         window.addEventListener("resize", handleResize);

// //         // =========================================================
// //         // Initial stage
// //         // =========================================================
// //         updateStageTargets(0);
// //         scheduleAuto();

// //         // =========================================================
// //         // Animate
// //         // =========================================================
// //         const tempTarget = new THREE.Vector3();

// //         const animate = () => {
// //           animationId = requestAnimationFrame(animate);

// //           const time = performance.now() * 0.001;

// //           // Earth slow rotation
// //           earth.rotation.y += 0.00085;
// //           clouds.rotation.y += 0.00125;

// //           // star / nebula drift
// //           stars.rotation.y += 0.000025;
// //           nebula.rotation.y += 0.000012;

// //           // moon orbit
// //           moonPivot.rotation.y += 0.00055;
// //           moon.rotation.y += 0.0006;

// //           // marker pulse
// //           const pulse = 1 + Math.sin(time * 3.2) * 0.18;
// //           markerGlow.scale.set(pulse, pulse, pulse);

// //           const ringPulse = 1 + Math.sin(time * 2.4) * 0.25;
// //           pulseRing.scale.set(ringPulse, ringPulse, ringPulse);
// //           ringMaterial.opacity = 0.45 + (Math.sin(time * 2.4) + 1) * 0.16;

// //           // keep ring facing outward from earth center
// //           pulseRing.lookAt(new THREE.Vector3(0, 0, 0));

// //           // subtle cinematic float
// //           const cinematicYOffset = Math.sin(time * 0.6) * 3.5;

// //           // smooth camera movement
// //           camera.position.x += (desiredCameraPos.x - camera.position.x) * 0.035;
// //           camera.position.y +=
// //             (desiredCameraPos.y + cinematicYOffset - camera.position.y) * 0.04;
// //           camera.position.z += (desiredCameraPos.z - camera.position.z) * 0.04;

// //           // smooth target lock
// //           lookTarget.lerp(desiredTarget, 0.06);
// //           controls.target.copy(lookTarget);

// //           // when user rotates manually, keep some lock softness
// //           controls.update();

// //           // slight camera look stabilization
// //           tempTarget.copy(controls.target);
// //           camera.lookAt(tempTarget);

// //           renderer.render(scene, camera);
// //         };

// //         animate();

// //         cleanupRef.current = () => {
// //           cancelAnimationFrame(animationId);
// //           clearTimeout(autoTimer);
// //           clearTimeout(finishTimer);
// //           stopAmbientSound();

// //           delete window.__JAPAN_DREAM_SKIP_INTRO__;

// //           window.removeEventListener("resize", handleResize);

// //           if (renderer?.domElement) {
// //             renderer.domElement.removeEventListener("wheel", handleWheel);
// //             renderer.domElement.removeEventListener(
// //               "pointerdown",
// //               handlePointerDown
// //             );
// //           }

// //           controls.dispose();

// //           starGeometry.dispose();
// //           starMaterial.dispose();

// //           nebulaGeometry.dispose();
// //           nebulaMaterial.dispose();

// //           earthGeometry.dispose();
// //           earthMaterial.dispose();
// //           cloudGeometry.dispose();
// //           cloudMaterial.dispose();
// //           atmosphereGeometry.dispose();
// //           atmosphereMaterial.dispose();

// //           moonGeometry.dispose();
// //           moonMaterial.dispose();

// //           markerGeometry.dispose();
// //           markerMaterial.dispose();
// //           glowGeometry.dispose();
// //           glowMaterial.dispose();
// //           ringGeometry.dispose();
// //           ringMaterial.dispose();
// //           spikeGeometry.dispose();
// //           spikeMaterial.dispose();

// //           renderer.dispose();

// //           if (container.contains(renderer.domElement)) {
// //             container.removeChild(renderer.domElement);
// //           }
// //         };

// //         // sync sound toggle
// //         const soundSyncInterval = setInterval(() => {
// //           if (soundOn) {
// //             startAmbientSound();
// //           } else {
// //             stopAmbientSound();
// //           }
// //         }, 250);

// //         const oldCleanup = cleanupRef.current;
// //         cleanupRef.current = () => {
// //           clearInterval(soundSyncInterval);
// //           oldCleanup?.();
// //         };
// //       } catch (err) {
// //         console.error("AnimationLanding init error:", err);
// //         onAnimationComplete?.();
// //       }
// //     };

// //     initScene();

// //     return () => {
// //       mounted = false;
// //       if (cleanupRef.current) cleanupRef.current();
// //     };
// //   }, [onAnimationComplete, soundOn, isSkipping]);

// //   const stageText = [
// //     "Deep Space",
// //     "Earth in View",
// //     "Orbital Descent",
// //     "Japan Lock",
// //     "Entering Japan",
// //   ];

// //   return (
// //     <div
// //       ref={containerRef}
// //       style={{
// //         position: "fixed",
// //         inset: 0,
// //         width: "100vw",
// //         height: "100vh",
// //         zIndex: 9999,
// //         overflow: "hidden",
// //         background:
// //           "radial-gradient(circle at top, #0b1224 0%, #060914 42%, #020308 100%)",
// //         cursor: "grab",
// //       }}
// //     >
// //       {/* top soft vignette */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           inset: 0,
// //           pointerEvents: "none",
// //           background:
// //             "radial-gradient(circle at center, transparent 45%, rgba(0,0,0,0.24) 100%)",
// //           zIndex: 2,
// //         }}
// //       />

// //       {/* premium top title */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           top: 24,
// //           left: "50%",
// //           transform: "translateX(-50%)",
// //           zIndex: 20,
// //           width: "min(1100px, calc(100% - 24px))",
// //           display: "flex",
// //           justifyContent: "space-between",
// //           alignItems: "flex-start",
// //           gap: 16,
// //           flexWrap: "wrap",
// //           pointerEvents: "none",
// //         }}
// //       >
// //         <div
// //           style={{
// //             pointerEvents: "auto",
// //             padding: "18px 22px",
// //             borderRadius: 22,
// //             background: "rgba(10, 14, 28, 0.42)",
// //             border: "1px solid rgba(255,255,255,0.12)",
// //             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //             backdropFilter: "blur(14px)",
// //             maxWidth: 760,
// //           }}
// //         >
// //           <div
// //             style={{
// //               display: "inline-flex",
// //               alignItems: "center",
// //               gap: 10,
// //               padding: "8px 14px",
// //               borderRadius: 999,
// //               background: "rgba(255,255,255,0.05)",
// //               border: "1px solid rgba(255,255,255,0.08)",
// //               color: "rgba(255,255,255,0.76)",
// //               fontSize: "0.78rem",
// //               letterSpacing: "0.14em",
// //               textTransform: "uppercase",
// //               marginBottom: 14,
// //             }}
// //           >
// //             Japan Dream Experience
// //           </div>

// //           <h1
// //             style={{
// //               margin: 0,
// //               fontSize: "clamp(2.1rem, 5vw, 4.5rem)",
// //               lineHeight: 1.02,
// //               fontWeight: 800,
// //               color: "#fff",
// //               letterSpacing: "-0.03em",
// //               textShadow: "0 12px 40px rgba(0,0,0,0.42)",
// //             }}
// //           >
// //             Journey to Japan
// //           </h1>

// //           <p
// //             style={{
// //               margin: "14px 0 0",
// //               color: "rgba(255,255,255,0.72)",
// //               fontSize: "clamp(0.95rem, 1.6vw, 1.08rem)",
// //               lineHeight: 1.6,
// //               maxWidth: 720,
// //             }}
// //           >
// //             Cinematic orbital entry into Japan with auto zoom, mouse drag
// //             rotation, wheel zoom, moon orbit, cloud layer, live stage tracking
// //             and premium HUD styling.
// //           </p>
// //         </div>

// //         {/* right control glass */}
// //         <div
// //           style={{
// //             pointerEvents: "auto",
// //             minWidth: 250,
// //             padding: "16px",
// //             borderRadius: 20,
// //             background: "rgba(10, 14, 28, 0.42)",
// //             border: "1px solid rgba(255,255,255,0.12)",
// //             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //             backdropFilter: "blur(14px)",
// //             color: "#fff",
// //           }}
// //         >
// //           <div
// //             style={{
// //               fontSize: "0.76rem",
// //               letterSpacing: "0.14em",
// //               textTransform: "uppercase",
// //               color: "rgba(255,255,255,0.55)",
// //               marginBottom: 12,
// //             }}
// //           >
// //             Controls
// //           </div>

// //           <div
// //             style={{
// //               display: "grid",
// //               gap: 10,
// //               fontSize: "0.95rem",
// //               color: "rgba(255,255,255,0.82)",
// //               marginBottom: 16,
// //             }}
// //           >
// //             <div>• Drag to rotate</div>
// //             <div>• Mouse wheel to zoom stages</div>
// //             <div>• Auto cinematic descent</div>
// //           </div>

// //           <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
// //             <button
// //               onClick={() => setSoundOn((prev) => !prev)}
// //               style={glassButtonStyle}
// //             >
// //               {soundOn ? "Sound: ON" : "Sound: OFF"}
// //             </button>

// //             <button
// //               onClick={() => {
// //                 if (window.__JAPAN_DREAM_SKIP_INTRO__) {
// //                   window.__JAPAN_DREAM_SKIP_INTRO__();
// //                 }
// //               }}
// //               style={{
// //                 ...glassButtonStyle,
// //                 background:
// //                   "linear-gradient(135deg, rgba(88,125,255,0.35), rgba(255,96,140,0.28))",
// //                 border: "1px solid rgba(255,255,255,0.16)",
// //               }}
// //             >
// //               Skip Intro
// //             </button>
// //           </div>
// //         </div>
// //       </div>

// //       {/* left stats card */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           left: 24,
// //           bottom: 24,
// //           zIndex: 20,
// //           width: "min(300px, calc(100vw - 48px))",
// //           padding: "18px 18px 16px",
// //           borderRadius: 22,
// //           background: "rgba(10, 14, 28, 0.42)",
// //           border: "1px solid rgba(255,255,255,0.12)",
// //           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //           backdropFilter: "blur(14px)",
// //           color: "#fff",
// //         }}
// //       >
// //         <div
// //           style={{
// //             fontSize: "0.75rem",
// //             letterSpacing: "0.14em",
// //             textTransform: "uppercase",
// //             color: "rgba(255,255,255,0.55)",
// //             marginBottom: 12,
// //           }}
// //         >
// //           Flight Status
// //         </div>

// //         <div
// //           style={{
// //             display: "grid",
// //             gridTemplateColumns: "1fr 1fr",
// //             gap: 10,
// //             marginBottom: 14,
// //           }}
// //         >
// //           <Stat label="Target" value="Japan" />
// //           <Stat label="Mode" value="Cinematic" />
// //           <Stat label="Orbit" value="Active" />
// //           <Stat label="Marker" value="Locked" />
// //         </div>

// //         <div
// //           style={{
// //             fontSize: "0.78rem",
// //             color: "rgba(255,255,255,0.6)",
// //             lineHeight: 1.6,
// //           }}
// //         >
// //           Premium orbital intro sequence with guided approach, target locking,
// //           Earth cloud layer and atmospheric reveal.
// //         </div>
// //       </div>

// //       {/* bottom center stage tracker */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           bottom: 24,
// //           left: "50%",
// //           transform: "translateX(-50%)",
// //           zIndex: 20,
// //           minWidth: "min(520px, calc(100vw - 48px))",
// //           maxWidth: "calc(100vw - 48px)",
// //           padding: "18px 22px",
// //           borderRadius: 22,
// //           background: "rgba(10, 14, 28, 0.42)",
// //           border: "1px solid rgba(255,255,255,0.12)",
// //           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //           backdropFilter: "blur(14px)",
// //           color: "#fff",
// //           textAlign: "center",
// //         }}
// //       >
// //         <div
// //           style={{
// //             fontSize: "0.76rem",
// //             letterSpacing: "0.14em",
// //             textTransform: "uppercase",
// //             color: "rgba(255,255,255,0.55)",
// //             marginBottom: 8,
// //           }}
// //         >
// //           Current Stage
// //         </div>

// //         <div
// //           style={{
// //             fontSize: "clamp(1rem, 2vw, 1.25rem)",
// //             fontWeight: 700,
// //             marginBottom: 14,
// //           }}
// //         >
// //           {stageText[zoomStage]}
// //         </div>

// //         <div
// //           style={{
// //             height: 6,
// //             borderRadius: 999,
// //             background: "rgba(255,255,255,0.08)",
// //             overflow: "hidden",
// //             marginBottom: 12,
// //           }}
// //         >
// //           <div
// //             style={{
// //               width: `${((zoomStage + 1) / stageText.length) * 100}%`,
// //               height: "100%",
// //               borderRadius: 999,
// //               background:
// //                 "linear-gradient(90deg, #5ea3ff 0%, #7b8cff 42%, #ff6f8f 100%)",
// //               boxShadow: "0 0 24px rgba(123,140,255,0.35)",
// //               transition: "width 0.5s ease",
// //             }}
// //           />
// //         </div>

// //         <div
// //           style={{
// //             display: "flex",
// //             justifyContent: "center",
// //             gap: 10,
// //             flexWrap: "wrap",
// //             fontSize: "0.88rem",
// //             color: "rgba(255,255,255,0.7)",
// //           }}
// //         >
// //           <span>Auto Zoom</span>
// //           <span>•</span>
// //           <span>Wheel Control</span>
// //           <span>•</span>
// //           <span>Drag Rotate</span>
// //         </div>
// //       </div>

// //       {/* japan reveal */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           inset: 0,
// //           display: "flex",
// //           alignItems: "center",
// //           justifyContent: "center",
// //           zIndex: 18,
// //           pointerEvents: "none",
// //           opacity: showJapanReveal ? 1 : 0,
// //           transform: showJapanReveal ? "scale(1)" : "scale(0.94)",
// //           transition: "all 900ms ease",
// //         }}
// //       >
// //         <div
// //           style={{
// //             textAlign: "center",
// //             padding: "24px 30px",
// //             borderRadius: 28,
// //             background: "rgba(10, 14, 28, 0.24)",
// //             backdropFilter: "blur(8px)",
// //           }}
// //         >
// //           <div
// //             style={{
// //               fontSize: "0.88rem",
// //               letterSpacing: "0.18em",
// //               textTransform: "uppercase",
// //               color: "rgba(255,255,255,0.7)",
// //               marginBottom: 12,
// //             }}
// //           >
// //             Destination Locked
// //           </div>

// //           <div
// //             style={{
// //               fontSize: "clamp(2.8rem, 8vw, 6rem)",
// //               fontWeight: 900,
// //               letterSpacing: "-0.05em",
// //               color: "#ffffff",
// //               textShadow:
// //                 "0 0 18px rgba(255,255,255,0.2), 0 0 40px rgba(88,125,255,0.22), 0 0 60px rgba(255,96,140,0.18)",
// //             }}
// //           >
// //             JAPAN
// //           </div>

// //           <div
// //             style={{
// //               marginTop: 10,
// //               fontSize: "1rem",
// //               color: "rgba(255,255,255,0.72)",
// //             }}
// //           >
// //             Entering dream trajectory...
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // function Stat({ label, value }) {
// //   return (
// //     <div
// //       style={{
// //         padding: "12px 12px",
// //         borderRadius: 16,
// //         background: "rgba(255,255,255,0.04)",
// //         border: "1px solid rgba(255,255,255,0.08)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           fontSize: "0.72rem",
// //           letterSpacing: "0.12em",
// //           textTransform: "uppercase",
// //           color: "rgba(255,255,255,0.52)",
// //           marginBottom: 6,
// //         }}
// //       >
// //         {label}
// //       </div>
// //       <div
// //         style={{
// //           fontSize: "1rem",
// //           fontWeight: 700,
// //           color: "#fff",
// //         }}
// //       >
// //         {value}
// //       </div>
// //     </div>
// //   );
// // }

// // const glassButtonStyle = {
// //   appearance: "none",
// //   border: "1px solid rgba(255,255,255,0.12)",
// //   background: "rgba(255,255,255,0.06)",
// //   color: "#fff",
// //   padding: "10px 14px",
// //   borderRadius: 14,
// //   fontSize: "0.92rem",
// //   fontWeight: 600,
// //   cursor: "pointer",
// //   transition: "all 0.25s ease",
// //   backdropFilter: "blur(8px)",
// // };



// // "use client";

// // import { useEffect, useRef, useState } from "react";
// // import * as THREE from "three";
// // import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// // export default function AnimationLanding({ onAnimationComplete }) {
// //   const containerRef = useRef(null);
// //   const cleanupRef = useRef(null);

// //   const [zoomStage, setZoomStage] = useState(0);
// //   const [soundOn, setSoundOn] = useState(false);
// //   const [showJapanReveal, setShowJapanReveal] = useState(false);

// //   // audio refs so sound can toggle without rebuilding WebGL scene
// //   const audioCtxRef = useRef(null);
// //   const gainNodeRef = useRef(null);
// //   const oscillatorRef = useRef(null);
// //   const audioStartedRef = useRef(false);

// //   // skip handler ref
// //   const skipHandlerRef = useRef(null);

// //   // =========================================================
// //   // AUDIO HELPERS
// //   // =========================================================
// //   const startAmbientSound = () => {
// //     try {
// //       if (audioStartedRef.current) return;

// //       const AudioContext =
// //         window.AudioContext || window.webkitAudioContext;
// //       if (!AudioContext) return;

// //       const audioCtx = new AudioContext();
// //       const oscillator = audioCtx.createOscillator();
// //       const gainNode = audioCtx.createGain();

// //       oscillator.type = "sine";
// //       oscillator.frequency.value = 72;
// //       gainNode.gain.value = 0.015;

// //       oscillator.connect(gainNode);
// //       gainNode.connect(audioCtx.destination);
// //       oscillator.start();

// //       audioCtxRef.current = audioCtx;
// //       gainNodeRef.current = gainNode;
// //       oscillatorRef.current = oscillator;
// //       audioStartedRef.current = true;
// //     } catch (e) {
// //       console.warn("Audio init failed:", e);
// //     }
// //   };

// //   const stopAmbientSound = () => {
// //     try {
// //       if (oscillatorRef.current) {
// //         oscillatorRef.current.stop();
// //         oscillatorRef.current.disconnect();
// //       }
// //     } catch {}

// //     try {
// //       if (gainNodeRef.current) {
// //         gainNodeRef.current.disconnect();
// //       }
// //     } catch {}

// //     try {
// //       if (
// //         audioCtxRef.current &&
// //         audioCtxRef.current.state !== "closed"
// //       ) {
// //         audioCtxRef.current.close();
// //       }
// //     } catch {}

// //     oscillatorRef.current = null;
// //     gainNodeRef.current = null;
// //     audioCtxRef.current = null;
// //     audioStartedRef.current = false;
// //   };

// //   // =========================================================
// //   // MAIN 3D EFFECT -> RUN ONLY ONCE
// //   // =========================================================
// //   useEffect(() => {
// //     if (!containerRef.current) return;

// //     let mounted = true;
// //     const container = containerRef.current;

// //     let scene,
// //       camera,
// //       renderer,
// //       controls,
// //       animationId,
// //       autoTimer,
// //       finishTimer;

// //     let stars,
// //       nebula,
// //       earth,
// //       clouds,
// //       atmosphere,
// //       moonPivot,
// //       moon,
// //       markerGlow,
// //       pulseRing;

// //     let starGeometry,
// //       starMaterial,
// //       nebulaGeometry,
// //       nebulaMaterial,
// //       earthGeometry,
// //       earthMaterial,
// //       cloudGeometry,
// //       cloudMaterial,
// //       atmosphereGeometry,
// //       atmosphereMaterial,
// //       moonGeometry,
// //       moonMaterial,
// //       markerGeometry,
// //       markerMaterial,
// //       glowGeometry,
// //       glowMaterial,
// //       ringGeometry,
// //       ringMaterial,
// //       spikeGeometry,
// //       spikeMaterial;

// //     const initScene = () => {
// //       try {
// //         // -----------------------------------------------------
// //         // WebGL support check
// //         // -----------------------------------------------------
// //         const testCanvas = document.createElement("canvas");
// //         const gl =
// //           testCanvas.getContext("webgl") ||
// //           testCanvas.getContext("experimental-webgl");

// //         if (!gl) {
// //           console.warn("WebGL not supported. Skipping intro animation.");
// //           onAnimationComplete?.();
// //           return;
// //         }

// //         // =====================================================
// //         // Scene / Camera / Renderer
// //         // =====================================================
// //         scene = new THREE.Scene();
// //         scene.background = new THREE.Color(0x02040a);
// //         scene.fog = new THREE.FogExp2(0x030611, 0.00032);

// //         camera = new THREE.PerspectiveCamera(
// //           52,
// //           window.innerWidth / window.innerHeight,
// //           0.1,
// //           40000
// //         );
// //         camera.position.set(0, 140, 2200);

// //         renderer = new THREE.WebGLRenderer({
// //           antialias: false,
// //           alpha: false,
// //           powerPreference: "default",
// //         });

// //         renderer.setSize(window.innerWidth, window.innerHeight);
// //         renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
// //         renderer.outputColorSpace = THREE.SRGBColorSpace;
// //         renderer.shadowMap.enabled = false;

// //         container.appendChild(renderer.domElement);

// //         // =====================================================
// //         // Controls
// //         // =====================================================
// //         controls = new OrbitControls(camera, renderer.domElement);
// //         controls.enablePan = false;
// //         controls.enableRotate = true;
// //         controls.enableZoom = true;
// //         controls.rotateSpeed = 0.55;
// //         controls.zoomSpeed = 0.9;
// //         controls.dampingFactor = 0.06;
// //         controls.enableDamping = true;
// //         controls.autoRotate = true;
// //         controls.autoRotateSpeed = 0.22;
// //         controls.minDistance = 40;
// //         controls.maxDistance = 2600;
// //         controls.minPolarAngle = Math.PI * 0.22;
// //         controls.maxPolarAngle = Math.PI * 0.78;

// //         // =====================================================
// //         // Lights
// //         // =====================================================
// //         const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
// //         scene.add(ambientLight);

// //         const sunLight = new THREE.PointLight(0xffffff, 2.2, 20000);
// //         sunLight.position.set(950, 300, 900);
// //         scene.add(sunLight);

// //         const blueRim = new THREE.PointLight(0x65a8ff, 1.4, 9000);
// //         blueRim.position.set(-500, -180, 600);
// //         scene.add(blueRim);

// //         const pinkFill = new THREE.PointLight(0xff6a8e, 0.7, 6000);
// //         pinkFill.position.set(0, 300, -400);
// //         scene.add(pinkFill);

// //         // =====================================================
// //         // Starfield (reduced)
// //         // =====================================================
// //         starGeometry = new THREE.BufferGeometry();
// //         const starCount = 8000; // reduced from 26000
// //         const starPositions = new Float32Array(starCount * 3);

// //         for (let i = 0; i < starCount; i++) {
// //           const i3 = i * 3;
// //           const radius = 2800 + Math.random() * 14000;
// //           const theta = Math.random() * Math.PI * 2;
// //           const phi = Math.acos(2 * Math.random() - 1);

// //           starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
// //           starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
// //           starPositions[i3 + 2] = radius * Math.cos(phi);
// //         }

// //         starGeometry.setAttribute(
// //           "position",
// //           new THREE.BufferAttribute(starPositions, 3)
// //         );

// //         starMaterial = new THREE.PointsMaterial({
// //           color: 0xffffff,
// //           size: 1.6,
// //           transparent: true,
// //           opacity: 0.95,
// //           sizeAttenuation: true,
// //         });

// //         stars = new THREE.Points(starGeometry, starMaterial);
// //         scene.add(stars);

// //         // =====================================================
// //         // Nebula (reduced)
// //         // =====================================================
// //         nebulaGeometry = new THREE.BufferGeometry();
// //         const nebulaCount = 2500; // reduced from 9000
// //         const nebulaPositions = new Float32Array(nebulaCount * 3);

// //         for (let i = 0; i < nebulaCount * 3; i++) {
// //           nebulaPositions[i] = (Math.random() - 0.5) * 18000;
// //         }

// //         nebulaGeometry.setAttribute(
// //           "position",
// //           new THREE.BufferAttribute(nebulaPositions, 3)
// //         );

// //         nebulaMaterial = new THREE.PointsMaterial({
// //           color: 0x728cff,
// //           size: 18,
// //           transparent: true,
// //           opacity: 0.06,
// //           sizeAttenuation: true,
// //         });

// //         nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
// //         scene.add(nebula);

// //         // =====================================================
// //         // Earth
// //         // =====================================================
// //         const earthRadius = 110;
// //         earthGeometry = new THREE.SphereGeometry(earthRadius, 48, 48);

// //         const earthCanvas = document.createElement("canvas");
// //         earthCanvas.width = 1024;
// //         earthCanvas.height = 512;
// //         const earthCtx = earthCanvas.getContext("2d");

// //         const oceanGrad = earthCtx.createLinearGradient(0, 0, 1024, 512);
// //         oceanGrad.addColorStop(0, "#143c9c");
// //         oceanGrad.addColorStop(0.3, "#1b56ca");
// //         oceanGrad.addColorStop(0.65, "#0e3f98");
// //         oceanGrad.addColorStop(1, "#072868");
// //         earthCtx.fillStyle = oceanGrad;
// //         earthCtx.fillRect(0, 0, 1024, 512);

// //         for (let i = 0; i < 2500; i++) {
// //           earthCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`;
// //           earthCtx.fillRect(
// //             Math.random() * 1024,
// //             Math.random() * 512,
// //             Math.random() * 2 + 1,
// //             Math.random() * 2 + 1
// //           );
// //         }

// //         const drawLand = (x, y, rx, ry, rot = 0, color = "#4ea55e") => {
// //           earthCtx.save();
// //           earthCtx.translate(x, y);
// //           earthCtx.rotate(rot);
// //           earthCtx.fillStyle = color;
// //           earthCtx.beginPath();
// //           earthCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
// //           earthCtx.fill();
// //           earthCtx.restore();
// //         };

// //         drawLand(150, 130, 90, 60, -0.25, "#4e9f58");
// //         drawLand(175, 195, 40, 45, 0.2, "#4e9f58");
// //         drawLand(235, 325, 45, 80, 0.18, "#4a9a55");
// //         drawLand(505, 130, 48, 35, 0.1, "#5eaf62");
// //         drawLand(530, 240, 60, 90, 0.08, "#519f5a");
// //         drawLand(690, 150, 150, 75, 0.05, "#5cad61");
// //         drawLand(750, 195, 60, 35, -0.1, "#5cad61");
// //         drawLand(800, 155, 9, 20, -0.45, "#73c56f");
// //         drawLand(812, 172, 6, 11, -0.35, "#73c56f");
// //         drawLand(795, 380, 60, 35, 0.1, "#4c9f58");

// //         const earthTexture = new THREE.CanvasTexture(earthCanvas);
// //         earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

// //         earthMaterial = new THREE.MeshPhongMaterial({
// //           map: earthTexture,
// //           shininess: 24,
// //           specular: 0x35558d,
// //         });

// //         earth = new THREE.Mesh(earthGeometry, earthMaterial);
// //         scene.add(earth);

// //         // =====================================================
// //         // Clouds
// //         // =====================================================
// //         cloudGeometry = new THREE.SphereGeometry(earthRadius + 2.4, 48, 48);

// //         const cloudCanvas = document.createElement("canvas");
// //         cloudCanvas.width = 1024;
// //         cloudCanvas.height = 512;
// //         const cloudCtx = cloudCanvas.getContext("2d");

// //         for (let i = 0; i < 160; i++) {
// //           cloudCtx.save();
// //           cloudCtx.globalAlpha = 0.04 + Math.random() * 0.07;
// //           cloudCtx.fillStyle = "#ffffff";
// //           cloudCtx.translate(Math.random() * 1024, Math.random() * 512);
// //           cloudCtx.rotate(Math.random() * Math.PI);
// //           cloudCtx.beginPath();
// //           cloudCtx.ellipse(
// //             0,
// //             0,
// //             20 + Math.random() * 60,
// //             8 + Math.random() * 18,
// //             0,
// //             0,
// //             Math.PI * 2
// //           );
// //           cloudCtx.fill();
// //           cloudCtx.restore();
// //         }

// //         const cloudTexture = new THREE.CanvasTexture(cloudCanvas);

// //         cloudMaterial = new THREE.MeshPhongMaterial({
// //           map: cloudTexture,
// //           transparent: true,
// //           opacity: 0.55,
// //           depthWrite: false,
// //         });

// //         clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
// //         earth.add(clouds);

// //         // =====================================================
// //         // Atmosphere
// //         // =====================================================
// //         atmosphereGeometry = new THREE.SphereGeometry(
// //           earthRadius + 8,
// //           48,
// //           48
// //         );

// //         atmosphereMaterial = new THREE.MeshPhongMaterial({
// //           color: 0x70c9ff,
// //           transparent: true,
// //           opacity: 0.14,
// //           side: THREE.BackSide,
// //           blending: THREE.AdditiveBlending,
// //         });

// //         atmosphere = new THREE.Mesh(
// //           atmosphereGeometry,
// //           atmosphereMaterial
// //         );
// //         earth.add(atmosphere);

// //         // =====================================================
// //         // Moon
// //         // =====================================================
// //         moonPivot = new THREE.Object3D();
// //         scene.add(moonPivot);

// //         moonGeometry = new THREE.SphereGeometry(30, 24, 24);

// //         const moonCanvas = document.createElement("canvas");
// //         moonCanvas.width = 256;
// //         moonCanvas.height = 256;
// //         const moonCtx = moonCanvas.getContext("2d");

// //         moonCtx.fillStyle = "#a3aab7";
// //         moonCtx.fillRect(0, 0, 256, 256);

// //         for (let i = 0; i < 40; i++) {
// //           moonCtx.fillStyle = i % 2 === 0 ? "#7e8797" : "#9199a8";
// //           moonCtx.beginPath();
// //           moonCtx.arc(
// //             Math.random() * 256,
// //             Math.random() * 256,
// //             4 + Math.random() * 16,
// //             0,
// //             Math.PI * 2
// //           );
// //           moonCtx.fill();
// //         }

// //         const moonTexture = new THREE.CanvasTexture(moonCanvas);

// //         moonMaterial = new THREE.MeshPhongMaterial({
// //           map: moonTexture,
// //           shininess: 4,
// //           specular: 0x222222,
// //         });

// //         moon = new THREE.Mesh(moonGeometry, moonMaterial);
// //         moon.position.set(380, 120, -100);
// //         moonPivot.add(moon);

// //         // =====================================================
// //         // Japan marker
// //         // =====================================================
// //         const latLonToVector3 = (lat, lon, radius) => {
// //           const phi = (90 - lat) * (Math.PI / 180);
// //           const theta = (lon + 180) * (Math.PI / 180);

// //           return new THREE.Vector3(
// //             -(radius * Math.sin(phi) * Math.cos(theta)),
// //             radius * Math.cos(phi),
// //             radius * Math.sin(phi) * Math.sin(theta)
// //           );
// //         };

// //         const japanPos = latLonToVector3(36.2, 138.2, earthRadius + 1.5);

// //         const markerGroup = new THREE.Group();
// //         earth.add(markerGroup);
// //         markerGroup.position.copy(japanPos);

// //         markerGeometry = new THREE.SphereGeometry(3.4, 16, 16);
// //         markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff5c82 });
// //         const japanMarker = new THREE.Mesh(markerGeometry, markerMaterial);
// //         markerGroup.add(japanMarker);

// //         glowGeometry = new THREE.SphereGeometry(8, 16, 16);
// //         glowMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff7d9a,
// //           transparent: true,
// //           opacity: 0.42,
// //           blending: THREE.AdditiveBlending,
// //         });
// //         markerGlow = new THREE.Mesh(glowGeometry, glowMaterial);
// //         markerGroup.add(markerGlow);

// //         ringGeometry = new THREE.RingGeometry(8, 11, 32);
// //         ringMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff7f98,
// //           transparent: true,
// //           opacity: 0.75,
// //           side: THREE.DoubleSide,
// //         });
// //         pulseRing = new THREE.Mesh(ringGeometry, ringMaterial);
// //         pulseRing.rotateX(Math.PI / 2);
// //         markerGroup.add(pulseRing);

// //         spikeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 18, 8);
// //         spikeMaterial = new THREE.MeshBasicMaterial({
// //           color: 0xff9eb1,
// //         });
// //         const spike = new THREE.Mesh(spikeGeometry, spikeMaterial);
// //         spike.position.y = 10;
// //         markerGroup.add(spike);

// //         // =====================================================
// //         // Camera helpers
// //         // =====================================================
// //         const lookTarget = new THREE.Vector3(0, 0, 0);
// //         const desiredTarget = new THREE.Vector3(0, 0, 0);
// //         const desiredCameraPos = new THREE.Vector3(0, 120, 2200);

// //         const getJapanWorldPos = () => {
// //           const p = new THREE.Vector3();
// //           markerGroup.getWorldPosition(p);
// //           return p;
// //         };

// //         // =====================================================
// //         // Stages
// //         // =====================================================
// //         const stages = [
// //           {
// //             label: "Deep Space",
// //             camera: new THREE.Vector3(0, 160, 2200),
// //             targetType: "earth",
// //             autoDelay: 2300,
// //           },
// //           {
// //             label: "Earth in View",
// //             camera: new THREE.Vector3(260, 120, 1050),
// //             targetType: "earth",
// //             autoDelay: 1800,
// //           },
// //           {
// //             label: "Orbital Descent",
// //             camera: new THREE.Vector3(200, 70, 420),
// //             targetType: "earth",
// //             autoDelay: 1800,
// //           },
// //           {
// //             label: "Japan Lock",
// //             camera: new THREE.Vector3(115, 35, 170),
// //             targetType: "japan",
// //             autoDelay: 1700,
// //           },
// //           {
// //             label: "Entering Japan",
// //             camera: new THREE.Vector3(55, 18, 72),
// //             targetType: "japan",
// //             autoDelay: 1300,
// //           },
// //         ];

// //         let currentStage = 0;
// //         let completed = false;
// //         let lastWheelTime = 0;
// //         let userInteracted = false;
// //         let introDone = false;

// //         const updateStageTargets = (stageIndex) => {
// //           const stage = stages[stageIndex];
// //           if (!stage) return;

// //           desiredCameraPos.copy(stage.camera);

// //           if (stage.targetType === "japan") {
// //             desiredTarget.copy(getJapanWorldPos());
// //           } else {
// //             desiredTarget.set(0, 0, 0);
// //           }

// //           setZoomStage(stageIndex);
// //         };

// //         const completeIntro = () => {
// //           if (introDone) return;
// //           introDone = true;
// //           setShowJapanReveal(true);

// //           finishTimer = setTimeout(() => {
// //             onAnimationComplete?.();
// //           }, 1600);
// //         };

// //         const setStage = (stageIndex) => {
// //           const clamped = Math.max(0, Math.min(stageIndex, stages.length - 1));
// //           currentStage = clamped;
// //           updateStageTargets(clamped);

// //           if (clamped === stages.length - 1 && !completed) {
// //             completed = true;
// //             completeIntro();
// //           } else if (clamped < stages.length - 1) {
// //             completed = false;
// //             setShowJapanReveal(false);
// //           }
// //         };

// //         const scheduleAuto = () => {
// //           clearTimeout(autoTimer);

// //           if (userInteracted) return;
// //           if (currentStage >= stages.length - 1) return;

// //           autoTimer = setTimeout(() => {
// //             if (!userInteracted && currentStage < stages.length - 1) {
// //               setStage(currentStage + 1);
// //               scheduleAuto();
// //             }
// //           }, stages[currentStage]?.autoDelay || 1800);
// //         };

// //         // =====================================================
// //         // User interaction
// //         // =====================================================
// //         const handleWheel = (e) => {
// //           e.preventDefault();

// //           userInteracted = true;
// //           controls.autoRotate = false;
// //           clearTimeout(autoTimer);

// //           const now = Date.now();
// //           if (now - lastWheelTime < 180) return;
// //           lastWheelTime = now;

// //           if (e.deltaY > 0 && currentStage < stages.length - 1) {
// //             setStage(currentStage + 1);
// //           } else if (e.deltaY < 0 && currentStage > 0) {
// //             clearTimeout(finishTimer);
// //             introDone = false;
// //             completed = false;
// //             setShowJapanReveal(false);
// //             setStage(currentStage - 1);
// //           }
// //         };

// //         const handlePointerDown = () => {
// //           userInteracted = true;
// //           controls.autoRotate = false;
// //           clearTimeout(autoTimer);
// //         };

// //         const handleSkip = () => {
// //           clearTimeout(autoTimer);
// //           clearTimeout(finishTimer);
// //           setStage(stages.length - 1);

// //           setTimeout(() => {
// //             onAnimationComplete?.();
// //           }, 500);
// //         };

// //         skipHandlerRef.current = handleSkip;

// //         renderer.domElement.addEventListener("wheel", handleWheel, {
// //           passive: false,
// //         });
// //         renderer.domElement.addEventListener("pointerdown", handlePointerDown);

// //         // =====================================================
// //         // Resize
// //         // =====================================================
// //         const handleResize = () => {
// //           if (!renderer || !camera) return;
// //           camera.aspect = window.innerWidth / window.innerHeight;
// //           camera.updateProjectionMatrix();
// //           renderer.setSize(window.innerWidth, window.innerHeight);
// //         };
// //         window.addEventListener("resize", handleResize);

// //         // =====================================================
// //         // Initial stage
// //         // =====================================================
// //         updateStageTargets(0);
// //         scheduleAuto();

// //         // =====================================================
// //         // Animate
// //         // =====================================================
// //         const tempTarget = new THREE.Vector3();

// //         const animate = () => {
// //           if (!mounted) return;
// //           animationId = requestAnimationFrame(animate);

// //           const time = performance.now() * 0.001;

// //           earth.rotation.y += 0.00085;
// //           clouds.rotation.y += 0.00125;
// //           stars.rotation.y += 0.000025;
// //           nebula.rotation.y += 0.000012;
// //           moonPivot.rotation.y += 0.00055;
// //           moon.rotation.y += 0.0006;

// //           const pulse = 1 + Math.sin(time * 3.2) * 0.18;
// //           markerGlow.scale.set(pulse, pulse, pulse);

// //           const ringPulse = 1 + Math.sin(time * 2.4) * 0.25;
// //           pulseRing.scale.set(ringPulse, ringPulse, ringPulse);
// //           ringMaterial.opacity = 0.45 + (Math.sin(time * 2.4) + 1) * 0.16;

// //           const cinematicYOffset = Math.sin(time * 0.6) * 3.5;

// //           camera.position.x += (desiredCameraPos.x - camera.position.x) * 0.035;
// //           camera.position.y +=
// //             (desiredCameraPos.y + cinematicYOffset - camera.position.y) * 0.04;
// //           camera.position.z += (desiredCameraPos.z - camera.position.z) * 0.04;

// //           lookTarget.lerp(desiredTarget, 0.06);
// //           controls.target.copy(lookTarget);
// //           controls.update();

// //           tempTarget.copy(controls.target);
// //           camera.lookAt(tempTarget);

// //           renderer.render(scene, camera);
// //         };

// //         animate();

// //         cleanupRef.current = () => {
// //           mounted = false;

// //           cancelAnimationFrame(animationId);
// //           clearTimeout(autoTimer);
// //           clearTimeout(finishTimer);

// //           window.removeEventListener("resize", handleResize);

// //           if (renderer?.domElement) {
// //             renderer.domElement.removeEventListener("wheel", handleWheel);
// //             renderer.domElement.removeEventListener(
// //               "pointerdown",
// //               handlePointerDown
// //             );
// //           }

// //           skipHandlerRef.current = null;

// //           controls?.dispose();

// //           starGeometry?.dispose();
// //           starMaterial?.dispose();

// //           nebulaGeometry?.dispose();
// //           nebulaMaterial?.dispose();

// //           earthGeometry?.dispose();
// //           earthMaterial?.dispose();

// //           cloudGeometry?.dispose();
// //           cloudMaterial?.dispose();

// //           atmosphereGeometry?.dispose();
// //           atmosphereMaterial?.dispose();

// //           moonGeometry?.dispose();
// //           moonMaterial?.dispose();

// //           markerGeometry?.dispose();
// //           markerMaterial?.dispose();

// //           glowGeometry?.dispose();
// //           glowMaterial?.dispose();

// //           ringGeometry?.dispose();
// //           ringMaterial?.dispose();

// //           spikeGeometry?.dispose();
// //           spikeMaterial?.dispose();

// //           renderer?.dispose();

// //           if (renderer?.domElement && container.contains(renderer.domElement)) {
// //             container.removeChild(renderer.domElement);
// //           }
// //         };
// //       } catch (err) {
// //         console.error("AnimationLanding init error:", err);
// //         onAnimationComplete?.();
// //       }
// //     };

// //     initScene();

// //     return () => {
// //       mounted = false;
// //       cleanupRef.current?.();
// //       stopAmbientSound();
// //     };
// //   }, [onAnimationComplete]);

// //   // =========================================================
// //   // SOUND TOGGLE EFFECT
// //   // =========================================================
// //   useEffect(() => {
// //     if (soundOn) {
// //       startAmbientSound();
// //     } else {
// //       stopAmbientSound();
// //     }

// //     return () => {};
// //   }, [soundOn]);

// //   const stageText = [
// //     "Deep Space",
// //     "Earth in View",
// //     "Orbital Descent",
// //     "Japan Lock",
// //     "Entering Japan",
// //   ];

// //   return (
// //     <div
// //       ref={containerRef}
// //       style={{
// //         position: "fixed",
// //         inset: 0,
// //         width: "100vw",
// //         height: "100vh",
// //         zIndex: 9999,
// //         overflow: "hidden",
// //         background:
// //           "radial-gradient(circle at top, #0b1224 0%, #060914 42%, #020308 100%)",
// //         cursor: "grab",
// //       }}
// //     >
// //       <div
// //         style={{
// //           position: "absolute",
// //           inset: 0,
// //           pointerEvents: "none",
// //           background:
// //             "radial-gradient(circle at center, transparent 45%, rgba(0,0,0,0.24) 100%)",
// //           zIndex: 2,
// //         }}
// //       />

// //       {/* premium top title */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           top: 24,
// //           left: "50%",
// //           transform: "translateX(-50%)",
// //           zIndex: 20,
// //           width: "min(1100px, calc(100% - 24px))",
// //           display: "flex",
// //           justifyContent: "space-between",
// //           alignItems: "flex-start",
// //           gap: 16,
// //           flexWrap: "wrap",
// //           pointerEvents: "none",
// //         }}
// //       >
// //         <div
// //           style={{
// //             pointerEvents: "auto",
// //             padding: "18px 22px",
// //             borderRadius: 22,
// //             background: "rgba(10, 14, 28, 0.42)",
// //             border: "1px solid rgba(255,255,255,0.12)",
// //             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //             backdropFilter: "blur(14px)",
// //             maxWidth: 760,
// //           }}
// //         >
// //           <div
// //             style={{
// //               display: "inline-flex",
// //               alignItems: "center",
// //               gap: 10,
// //               padding: "8px 14px",
// //               borderRadius: 999,
// //               background: "rgba(255,255,255,0.05)",
// //               border: "1px solid rgba(255,255,255,0.08)",
// //               color: "rgba(255,255,255,0.76)",
// //               fontSize: "0.78rem",
// //               letterSpacing: "0.14em",
// //               textTransform: "uppercase",
// //               marginBottom: 14,
// //             }}
// //           >
// //             Japan Dream Experience
// //           </div>

// //           <h1
// //             style={{
// //               margin: 0,
// //               fontSize: "clamp(2.1rem, 5vw, 4.5rem)",
// //               lineHeight: 1.02,
// //               fontWeight: 800,
// //               color: "#fff",
// //               letterSpacing: "-0.03em",
// //               textShadow: "0 12px 40px rgba(0,0,0,0.42)",
// //             }}
// //           >
// //             Journey to Japan
// //           </h1>

// //           <p
// //             style={{
// //               margin: "14px 0 0",
// //               color: "rgba(255,255,255,0.72)",
// //               fontSize: "clamp(0.95rem, 1.6vw, 1.08rem)",
// //               lineHeight: 1.6,
// //               maxWidth: 720,
// //             }}
// //           >
// //             Cinematic orbital entry into Japan with auto zoom, mouse drag
// //             rotation, wheel zoom, moon orbit, cloud layer, live stage tracking
// //             and premium HUD styling.
// //           </p>
// //         </div>

// //         <div
// //           style={{
// //             pointerEvents: "auto",
// //             minWidth: 250,
// //             padding: "16px",
// //             borderRadius: 20,
// //             background: "rgba(10, 14, 28, 0.42)",
// //             border: "1px solid rgba(255,255,255,0.12)",
// //             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //             backdropFilter: "blur(14px)",
// //             color: "#fff",
// //           }}
// //         >
// //           <div
// //             style={{
// //               fontSize: "0.76rem",
// //               letterSpacing: "0.14em",
// //               textTransform: "uppercase",
// //               color: "rgba(255,255,255,0.55)",
// //               marginBottom: 12,
// //             }}
// //           >
// //             Controls
// //           </div>

// //           <div
// //             style={{
// //               display: "grid",
// //               gap: 10,
// //               fontSize: "0.95rem",
// //               color: "rgba(255,255,255,0.82)",
// //               marginBottom: 16,
// //             }}
// //           >
// //             <div>• Drag to rotate</div>
// //             <div>• Mouse wheel to zoom stages</div>
// //             <div>• Auto cinematic descent</div>
// //           </div>

// //           <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
// //             <button
// //               onClick={() => setSoundOn((prev) => !prev)}
// //               style={glassButtonStyle}
// //             >
// //               {soundOn ? "Sound: ON" : "Sound: OFF"}
// //             </button>

// //             <button
// //               onClick={() => {
// //                 if (skipHandlerRef.current) {
// //                   skipHandlerRef.current();
// //                 }
// //               }}
// //               style={{
// //                 ...glassButtonStyle,
// //                 background:
// //                   "linear-gradient(135deg, rgba(88,125,255,0.35), rgba(255,96,140,0.28))",
// //                 border: "1px solid rgba(255,255,255,0.16)",
// //               }}
// //             >
// //               Skip Intro
// //             </button>
// //           </div>
// //         </div>
// //       </div>

// //       {/* left stats card */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           left: 24,
// //           bottom: 24,
// //           zIndex: 20,
// //           width: "min(300px, calc(100vw - 48px))",
// //           padding: "18px 18px 16px",
// //           borderRadius: 22,
// //           background: "rgba(10, 14, 28, 0.42)",
// //           border: "1px solid rgba(255,255,255,0.12)",
// //           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //           backdropFilter: "blur(14px)",
// //           color: "#fff",
// //         }}
// //       >
// //         <div
// //           style={{
// //             fontSize: "0.75rem",
// //             letterSpacing: "0.14em",
// //             textTransform: "uppercase",
// //             color: "rgba(255,255,255,0.55)",
// //             marginBottom: 12,
// //           }}
// //         >
// //           Flight Status
// //         </div>

// //         <div
// //           style={{
// //             display: "grid",
// //             gridTemplateColumns: "1fr 1fr",
// //             gap: 10,
// //             marginBottom: 14,
// //           }}
// //         >
// //           <Stat label="Target" value="Japan" />
// //           <Stat label="Mode" value="Cinematic" />
// //           <Stat label="Orbit" value="Active" />
// //           <Stat label="Marker" value="Locked" />
// //         </div>

// //         <div
// //           style={{
// //             fontSize: "0.78rem",
// //             color: "rgba(255,255,255,0.6)",
// //             lineHeight: 1.6,
// //           }}
// //         >
// //           Premium orbital intro sequence with guided approach, target locking,
// //           Earth cloud layer and atmospheric reveal.
// //         </div>
// //       </div>

// //       {/* bottom center stage tracker */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           bottom: 24,
// //           left: "50%",
// //           transform: "translateX(-50%)",
// //           zIndex: 20,
// //           minWidth: "min(520px, calc(100vw - 48px))",
// //           maxWidth: "calc(100vw - 48px)",
// //           padding: "18px 22px",
// //           borderRadius: 22,
// //           background: "rgba(10, 14, 28, 0.42)",
// //           border: "1px solid rgba(255,255,255,0.12)",
// //           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
// //           backdropFilter: "blur(14px)",
// //           color: "#fff",
// //           textAlign: "center",
// //         }}
// //       >
// //         <div
// //           style={{
// //             fontSize: "0.76rem",
// //             letterSpacing: "0.14em",
// //             textTransform: "uppercase",
// //             color: "rgba(255,255,255,0.55)",
// //             marginBottom: 8,
// //           }}
// //         >
// //           Current Stage
// //         </div>

// //         <div
// //           style={{
// //             fontSize: "clamp(1rem, 2vw, 1.25rem)",
// //             fontWeight: 700,
// //             marginBottom: 14,
// //           }}
// //         >
// //           {stageText[zoomStage]}
// //         </div>

// //         <div
// //           style={{
// //             height: 6,
// //             borderRadius: 999,
// //             background: "rgba(255,255,255,0.08)",
// //             overflow: "hidden",
// //             marginBottom: 12,
// //           }}
// //         >
// //           <div
// //             style={{
// //               width: `${((zoomStage + 1) / stageText.length) * 100}%`,
// //               height: "100%",
// //               borderRadius: 999,
// //               background:
// //                 "linear-gradient(90deg, #5ea3ff 0%, #7b8cff 42%, #ff6f8f 100%)",
// //               boxShadow: "0 0 24px rgba(123,140,255,0.35)",
// //               transition: "width 0.5s ease",
// //             }}
// //           />
// //         </div>

// //         <div
// //           style={{
// //             display: "flex",
// //             justifyContent: "center",
// //             gap: 10,
// //             flexWrap: "wrap",
// //             fontSize: "0.88rem",
// //             color: "rgba(255,255,255,0.7)",
// //           }}
// //         >
// //           <span>Auto Zoom</span>
// //           <span>•</span>
// //           <span>Wheel Control</span>
// //           <span>•</span>
// //           <span>Drag Rotate</span>
// //         </div>
// //       </div>

// //       {/* japan reveal */}
// //       <div
// //         style={{
// //           position: "absolute",
// //           inset: 0,
// //           display: "flex",
// //           alignItems: "center",
// //           justifyContent: "center",
// //           zIndex: 18,
// //           pointerEvents: "none",
// //           opacity: showJapanReveal ? 1 : 0,
// //           transform: showJapanReveal ? "scale(1)" : "scale(0.94)",
// //           transition: "all 900ms ease",
// //         }}
// //       >
// //         <div
// //           style={{
// //             textAlign: "center",
// //             padding: "24px 30px",
// //             borderRadius: 28,
// //             background: "rgba(10, 14, 28, 0.24)",
// //             backdropFilter: "blur(8px)",
// //           }}
// //         >
// //           <div
// //             style={{
// //               fontSize: "0.88rem",
// //               letterSpacing: "0.18em",
// //               textTransform: "uppercase",
// //               color: "rgba(255,255,255,0.7)",
// //               marginBottom: 12,
// //             }}
// //           >
// //             Destination Locked
// //           </div>

// //           <div
// //             style={{
// //               fontSize: "clamp(2.8rem, 8vw, 6rem)",
// //               fontWeight: 900,
// //               letterSpacing: "-0.05em",
// //               color: "#ffffff",
// //               textShadow:
// //                 "0 0 18px rgba(255,255,255,0.2), 0 0 40px rgba(88,125,255,0.22), 0 0 60px rgba(255,96,140,0.18)",
// //             }}
// //           >
// //             JAPAN
// //           </div>

// //           <div
// //             style={{
// //               marginTop: 10,
// //               fontSize: "1rem",
// //               color: "rgba(255,255,255,0.72)",
// //             }}
// //           >
// //             Entering dream trajectory...
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // function Stat({ label, value }) {
// //   return (
// //     <div
// //       style={{
// //         padding: "12px 12px",
// //         borderRadius: 16,
// //         background: "rgba(255,255,255,0.04)",
// //         border: "1px solid rgba(255,255,255,0.08)",
// //       }}
// //     >
// //       <div
// //         style={{
// //           fontSize: "0.72rem",
// //           letterSpacing: "0.12em",
// //           textTransform: "uppercase",
// //           color: "rgba(255,255,255,0.52)",
// //           marginBottom: 6,
// //         }}
// //       >
// //         {label}
// //       </div>
// //       <div
// //         style={{
// //           fontSize: "1rem",
// //           fontWeight: 700,
// //           color: "#fff",
// //         }}
// //       >
// //         {value}
// //       </div>
// //     </div>
// //   );
// // }

// // const glassButtonStyle = {
// //   appearance: "none",
// //   border: "1px solid rgba(255,255,255,0.12)",
// //   background: "rgba(255,255,255,0.06)",
// //   color: "#fff",
// //   padding: "10px 14px",
// //   borderRadius: 14,
// //   fontSize: "0.92rem",
// //   fontWeight: 600,
// //   cursor: "pointer",
// //   transition: "all 0.25s ease",
// //   backdropFilter: "blur(8px)",
// // };





// "use client";

// import { useEffect, useRef, useState } from "react";
// import * as THREE from "three";

// export default function AnimationLanding({ onAnimationComplete }) {
//   const containerRef = useRef(null);
//   const cleanupRef = useRef(null);

//   const [zoomStage, setZoomStage] = useState(0);
//   const [soundOn, setSoundOn] = useState(false);
//   const [showJapanReveal, setShowJapanReveal] = useState(false);

//   const audioCtxRef = useRef(null);
//   const gainNodeRef = useRef(null);
//   const oscillatorRef = useRef(null);
//   const audioStartedRef = useRef(false);

//   const skipHandlerRef = useRef(null);

//   const startAmbientSound = () => {
//     try {
//       if (audioStartedRef.current) return;

//       const AudioContext = window.AudioContext || window.webkitAudioContext;
//       if (!AudioContext) return;

//       const audioCtx = new AudioContext();
//       const oscillator = audioCtx.createOscillator();
//       const gainNode = audioCtx.createGain();

//       oscillator.type = "sine";
//       oscillator.frequency.value = 72;
//       gainNode.gain.value = 0.015;

//       oscillator.connect(gainNode);
//       gainNode.connect(audioCtx.destination);
//       oscillator.start();

//       audioCtxRef.current = audioCtx;
//       gainNodeRef.current = gainNode;
//       oscillatorRef.current = oscillator;
//       audioStartedRef.current = true;
//     } catch (e) {
//       console.warn("Audio init failed:", e);
//     }
//   };

//   const stopAmbientSound = () => {
//     try {
//       if (oscillatorRef.current) {
//         oscillatorRef.current.stop();
//         oscillatorRef.current.disconnect();
//       }
//     } catch {}

//     try {
//       if (gainNodeRef.current) gainNodeRef.current.disconnect();
//     } catch {}

//     try {
//       if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
//         audioCtxRef.current.close();
//       }
//     } catch {}

//     oscillatorRef.current = null;
//     gainNodeRef.current = null;
//     audioCtxRef.current = null;
//     audioStartedRef.current = false;
//   };

//   useEffect(() => {
//     if (!containerRef.current) return;

//     let mounted = true;
//     const container = containerRef.current;

//     let scene, camera, renderer, animationId, autoTimer, finishTimer;
//     let stars, nebula, earth, clouds, atmosphere, moonPivot, moon, markerGlow, pulseRing;

//     let starGeometry,
//       starMaterial,
//       nebulaGeometry,
//       nebulaMaterial,
//       earthGeometry,
//       earthMaterial,
//       cloudGeometry,
//       cloudMaterial,
//       atmosphereGeometry,
//       atmosphereMaterial,
//       moonGeometry,
//       moonMaterial,
//       markerGeometry,
//       markerMaterial,
//       glowGeometry,
//       glowMaterial,
//       ringGeometry,
//       ringMaterial,
//       spikeGeometry,
//       spikeMaterial;

//     const initScene = () => {
//       try {
//         console.log("[AnimationLanding] initScene started");

//         const testCanvas = document.createElement("canvas");
//         const gl =
//           testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");

//         if (!gl) {
//           console.warn("WebGL not supported. Skipping intro animation.");
//           onAnimationComplete?.();
//           return;
//         }

//         console.log("[AnimationLanding] WebGL OK, building scene");

//         scene = new THREE.Scene();
//         scene.background = new THREE.Color(0x02040a);
//         scene.fog = new THREE.FogExp2(0x030611, 0.00032);

//         camera = new THREE.PerspectiveCamera(
//           52,
//           window.innerWidth / window.innerHeight,
//           0.1,
//           40000
//         );
//         camera.position.set(0, 140, 2200);

//         renderer = new THREE.WebGLRenderer({
//           antialias: false,
//           alpha: false,
//           powerPreference: "default",
//         });

//         renderer.setSize(window.innerWidth, window.innerHeight);
//         renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
//         renderer.outputColorSpace = THREE.SRGBColorSpace;
//         renderer.shadowMap.enabled = false;

//         container.appendChild(renderer.domElement);

//         // Lights
//         scene.add(new THREE.AmbientLight(0xffffff, 0.95));
//         const sunLight = new THREE.PointLight(0xffffff, 2.2, 20000);
//         sunLight.position.set(950, 300, 900);
//         scene.add(sunLight);

//         const blueRim = new THREE.PointLight(0x65a8ff, 1.4, 9000);
//         blueRim.position.set(-500, -180, 600);
//         scene.add(blueRim);

//         const pinkFill = new THREE.PointLight(0xff6a8e, 0.7, 6000);
//         pinkFill.position.set(0, 300, -400);
//         scene.add(pinkFill);

//         // Starfield
//         starGeometry = new THREE.BufferGeometry();
//         const starCount = 8000;
//         const starPositions = new Float32Array(starCount * 3);

//         for (let i = 0; i < starCount; i++) {
//           const i3 = i * 3;
//           const radius = 2800 + Math.random() * 14000;
//           const theta = Math.random() * Math.PI * 2;
//           const phi = Math.acos(2 * Math.random() - 1);

//           starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
//           starPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
//           starPositions[i3 + 2] = radius * Math.cos(phi);
//         }

//         starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
//         starMaterial = new THREE.PointsMaterial({
//           color: 0xffffff,
//           size: 1.6,
//           transparent: true,
//           opacity: 0.95,
//           sizeAttenuation: true,
//         });
//         stars = new THREE.Points(starGeometry, starMaterial);
//         scene.add(stars);

//         // Nebula
//         nebulaGeometry = new THREE.BufferGeometry();
//         const nebulaCount = 2500;
//         const nebulaPositions = new Float32Array(nebulaCount * 3);
//         for (let i = 0; i < nebulaCount * 3; i++) {
//           nebulaPositions[i] = (Math.random() - 0.5) * 18000;
//         }
//         nebulaGeometry.setAttribute("position", new THREE.BufferAttribute(nebulaPositions, 3));
//         nebulaMaterial = new THREE.PointsMaterial({
//           color: 0x728cff,
//           size: 18,
//           transparent: true,
//           opacity: 0.06,
//           sizeAttenuation: true,
//         });
//         nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
//         scene.add(nebula);

//         // Earth
//         const earthRadius = 110;
//         earthGeometry = new THREE.SphereGeometry(earthRadius, 48, 48);

//         const earthCanvas = document.createElement("canvas");
//         earthCanvas.width = 1024;
//         earthCanvas.height = 512;
//         const earthCtx = earthCanvas.getContext("2d");

//         const oceanGrad = earthCtx.createLinearGradient(0, 0, 1024, 512);
//         oceanGrad.addColorStop(0, "#143c9c");
//         oceanGrad.addColorStop(0.3, "#1b56ca");
//         oceanGrad.addColorStop(0.65, "#0e3f98");
//         oceanGrad.addColorStop(1, "#072868");
//         earthCtx.fillStyle = oceanGrad;
//         earthCtx.fillRect(0, 0, 1024, 512);

//         for (let i = 0; i < 2500; i++) {
//           earthCtx.fillStyle = `rgba(255,255,255,${Math.random() * 0.018})`;
//           earthCtx.fillRect(
//             Math.random() * 1024,
//             Math.random() * 512,
//             Math.random() * 2 + 1,
//             Math.random() * 2 + 1
//           );
//         }

//         const drawLand = (x, y, rx, ry, rot = 0, color = "#4ea55e") => {
//           earthCtx.save();
//           earthCtx.translate(x, y);
//           earthCtx.rotate(rot);
//           earthCtx.fillStyle = color;
//           earthCtx.beginPath();
//           earthCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
//           earthCtx.fill();
//           earthCtx.restore();
//         };

//         drawLand(150, 130, 90, 60, -0.25, "#4e9f58");
//         drawLand(175, 195, 40, 45, 0.2, "#4e9f58");
//         drawLand(235, 325, 45, 80, 0.18, "#4a9a55");
//         drawLand(505, 130, 48, 35, 0.1, "#5eaf62");
//         drawLand(530, 240, 60, 90, 0.08, "#519f5a");
//         drawLand(690, 150, 150, 75, 0.05, "#5cad61");
//         drawLand(750, 195, 60, 35, -0.1, "#5cad61");
//         drawLand(800, 155, 9, 20, -0.45, "#73c56f");
//         drawLand(812, 172, 6, 11, -0.35, "#73c56f");
//         drawLand(795, 380, 60, 35, 0.1, "#4c9f58");

//         const earthTexture = new THREE.CanvasTexture(earthCanvas);
//         earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

//         earthMaterial = new THREE.MeshPhongMaterial({
//           map: earthTexture,
//           shininess: 24,
//           specular: 0x35558d,
//         });

//         earth = new THREE.Mesh(earthGeometry, earthMaterial);
//         scene.add(earth);

//         // Clouds
//         cloudGeometry = new THREE.SphereGeometry(earthRadius + 2.4, 48, 48);
//         const cloudCanvas = document.createElement("canvas");
//         cloudCanvas.width = 1024;
//         cloudCanvas.height = 512;
//         const cloudCtx = cloudCanvas.getContext("2d");

//         for (let i = 0; i < 160; i++) {
//           cloudCtx.save();
//           cloudCtx.globalAlpha = 0.04 + Math.random() * 0.07;
//           cloudCtx.fillStyle = "#ffffff";
//           cloudCtx.translate(Math.random() * 1024, Math.random() * 512);
//           cloudCtx.rotate(Math.random() * Math.PI);
//           cloudCtx.beginPath();
//           cloudCtx.ellipse(0, 0, 20 + Math.random() * 60, 8 + Math.random() * 18, 0, 0, Math.PI * 2);
//           cloudCtx.fill();
//           cloudCtx.restore();
//         }

//         const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
//         cloudMaterial = new THREE.MeshPhongMaterial({
//           map: cloudTexture,
//           transparent: true,
//           opacity: 0.55,
//           depthWrite: false,
//         });
//         clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
//         earth.add(clouds);

//         // Atmosphere
//         atmosphereGeometry = new THREE.SphereGeometry(earthRadius + 8, 48, 48);
//         atmosphereMaterial = new THREE.MeshPhongMaterial({
//           color: 0x70c9ff,
//           transparent: true,
//           opacity: 0.14,
//           side: THREE.BackSide,
//           blending: THREE.AdditiveBlending,
//         });
//         atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
//         earth.add(atmosphere);

//         // Moon
//         moonPivot = new THREE.Object3D();
//         scene.add(moonPivot);

//         moonGeometry = new THREE.SphereGeometry(30, 24, 24);
//         const moonCanvas = document.createElement("canvas");
//         moonCanvas.width = 256;
//         moonCanvas.height = 256;
//         const moonCtx = moonCanvas.getContext("2d");

//         moonCtx.fillStyle = "#a3aab7";
//         moonCtx.fillRect(0, 0, 256, 256);

//         for (let i = 0; i < 40; i++) {
//           moonCtx.fillStyle = i % 2 === 0 ? "#7e8797" : "#9199a8";
//           moonCtx.beginPath();
//           moonCtx.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 16, 0, Math.PI * 2);
//           moonCtx.fill();
//         }

//         const moonTexture = new THREE.CanvasTexture(moonCanvas);
//         moonMaterial = new THREE.MeshPhongMaterial({
//           map: moonTexture,
//           shininess: 4,
//           specular: 0x222222,
//         });
//         moon = new THREE.Mesh(moonGeometry, moonMaterial);
//         moon.position.set(380, 120, -100);
//         moonPivot.add(moon);

//         // Japan marker
//         const latLonToVector3 = (lat, lon, radius) => {
//           const phi = (90 - lat) * (Math.PI / 180);
//           const theta = (lon + 180) * (Math.PI / 180);
//           return new THREE.Vector3(
//             -(radius * Math.sin(phi) * Math.cos(theta)),
//             radius * Math.cos(phi),
//             radius * Math.sin(phi) * Math.sin(theta)
//           );
//         };

//         const japanPos = latLonToVector3(36.2, 138.2, earthRadius + 1.5);
//         const markerGroup = new THREE.Group();
//         earth.add(markerGroup);
//         markerGroup.position.copy(japanPos);

//         markerGeometry = new THREE.SphereGeometry(3.4, 16, 16);
//         markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff5c82 });
//         const japanMarker = new THREE.Mesh(markerGeometry, markerMaterial);
//         markerGroup.add(japanMarker);

//         glowGeometry = new THREE.SphereGeometry(8, 16, 16);
//         glowMaterial = new THREE.MeshBasicMaterial({
//           color: 0xff7d9a,
//           transparent: true,
//           opacity: 0.42,
//           blending: THREE.AdditiveBlending,
//         });
//         markerGlow = new THREE.Mesh(glowGeometry, glowMaterial);
//         markerGroup.add(markerGlow);

//         ringGeometry = new THREE.RingGeometry(8, 11, 32);
//         ringMaterial = new THREE.MeshBasicMaterial({
//           color: 0xff7f98,
//           transparent: true,
//           opacity: 0.75,
//           side: THREE.DoubleSide,
//         });
//         pulseRing = new THREE.Mesh(ringGeometry, ringMaterial);
//         pulseRing.rotateX(Math.PI / 2);
//         markerGroup.add(pulseRing);

//         spikeGeometry = new THREE.CylinderGeometry(0.3, 0.3, 18, 8);
//         spikeMaterial = new THREE.MeshBasicMaterial({ color: 0xff9eb1 });
//         const spike = new THREE.Mesh(spikeGeometry, spikeMaterial);
//         spike.position.y = 10;
//         markerGroup.add(spike);

//         // Camera helpers
//         const lookTarget = new THREE.Vector3(0, 0, 0);
//         const desiredTarget = new THREE.Vector3(0, 0, 0);
//         const desiredCameraPos = new THREE.Vector3(0, 120, 2200);

//         const getJapanWorldPos = () => {
//           const p = new THREE.Vector3();
//           markerGroup.getWorldPosition(p);
//           return p;
//         };

//         const stages = [
//           { camera: new THREE.Vector3(0, 160, 2200), targetType: "earth", autoDelay: 2300 },
//           { camera: new THREE.Vector3(260, 120, 1050), targetType: "earth", autoDelay: 1800 },
//           { camera: new THREE.Vector3(200, 70, 420), targetType: "earth", autoDelay: 1800 },
//           { camera: new THREE.Vector3(115, 35, 170), targetType: "japan", autoDelay: 1700 },
//           { camera: new THREE.Vector3(55, 18, 72), targetType: "japan", autoDelay: 1300 },
//         ];

//         let currentStage = 0;
//         let completed = false;
//         let userInteracted = false;
//         let introDone = false;
//         let dragging = false;
//         let lastPointer = { x: 0, y: 0 };
//         let manualRotation = { x: 0, y: 0 };

//         const updateStageTargets = (stageIndex) => {
//           const stage = stages[stageIndex];
//           if (!stage) return;
//           desiredCameraPos.copy(stage.camera);
//           desiredTarget.copy(stage.targetType === "japan" ? getJapanWorldPos() : new THREE.Vector3(0, 0, 0));
//           setZoomStage(stageIndex);
//         };

//         const completeIntro = () => {
//           if (introDone) return;
//           introDone = true;
//           setShowJapanReveal(true);
//           finishTimer = setTimeout(() => onAnimationComplete?.(), 1600);
//         };

//         const setStage = (stageIndex) => {
//           const clamped = Math.max(0, Math.min(stageIndex, stages.length - 1));
//           currentStage = clamped;
//           updateStageTargets(clamped);

//           if (clamped === stages.length - 1 && !completed) {
//             completed = true;
//             completeIntro();
//           } else if (clamped < stages.length - 1) {
//             completed = false;
//             setShowJapanReveal(false);
//           }
//         };

//         const scheduleAuto = () => {
//           clearTimeout(autoTimer);
//           if (userInteracted || currentStage >= stages.length - 1) return;
//           autoTimer = setTimeout(() => {
//             if (!userInteracted && currentStage < stages.length - 1) {
//               setStage(currentStage + 1);
//               scheduleAuto();
//             }
//           }, stages[currentStage]?.autoDelay || 1800);
//         };

//         // Manual rotation via drag (replaces OrbitControls)
//         const handlePointerDown = (e) => {
//           userInteracted = true;
//           dragging = true;
//           clearTimeout(autoTimer);
//           lastPointer = { x: e.clientX, y: e.clientY };
//         };
//         const handlePointerMove = (e) => {
//           if (!dragging) return;
//           const dx = e.clientX - lastPointer.x;
//           const dy = e.clientY - lastPointer.y;
//           manualRotation.y += dx * 0.005;
//           manualRotation.x += dy * 0.005;
//           lastPointer = { x: e.clientX, y: e.clientY };
//         };
//         const handlePointerUp = () => {
//           dragging = false;
//         };

//         let lastWheelTime = 0;
//         const handleWheel = (e) => {
//           e.preventDefault();
//           userInteracted = true;
//           clearTimeout(autoTimer);

//           const now = Date.now();
//           if (now - lastWheelTime < 180) return;
//           lastWheelTime = now;

//           if (e.deltaY > 0 && currentStage < stages.length - 1) {
//             setStage(currentStage + 1);
//           } else if (e.deltaY < 0 && currentStage > 0) {
//             clearTimeout(finishTimer);
//             introDone = false;
//             completed = false;
//             setShowJapanReveal(false);
//             setStage(currentStage - 1);
//           }
//         };

//         const handleSkip = () => {
//           clearTimeout(autoTimer);
//           clearTimeout(finishTimer);
//           setStage(stages.length - 1);
//           setTimeout(() => onAnimationComplete?.(), 500);
//         };
//         skipHandlerRef.current = handleSkip;

//         renderer.domElement.addEventListener("wheel", handleWheel, { passive: false });
//         renderer.domElement.addEventListener("pointerdown", handlePointerDown);
//         window.addEventListener("pointermove", handlePointerMove);
//         window.addEventListener("pointerup", handlePointerUp);

//         const handleResize = () => {
//           if (!renderer || !camera) return;
//           camera.aspect = window.innerWidth / window.innerHeight;
//           camera.updateProjectionMatrix();
//           renderer.setSize(window.innerWidth, window.innerHeight);
//         };
//         window.addEventListener("resize", handleResize);

//         updateStageTargets(0);
//         scheduleAuto();

//         const tempTarget = new THREE.Vector3();
//         let autoAngle = 0;

//         const animate = () => {
//           if (!mounted) return;
//           animationId = requestAnimationFrame(animate);

//           const time = performance.now() * 0.001;

//           earth.rotation.y += 0.00085;
//           clouds.rotation.y += 0.00125;
//           stars.rotation.y += 0.000025;
//           nebula.rotation.y += 0.000012;
//           moonPivot.rotation.y += 0.00055;
//           moon.rotation.y += 0.0006;

//           const pulse = 1 + Math.sin(time * 3.2) * 0.18;
//           markerGlow.scale.set(pulse, pulse, pulse);

//           const ringPulse = 1 + Math.sin(time * 2.4) * 0.25;
//           pulseRing.scale.set(ringPulse, ringPulse, ringPulse);
//           ringMaterial.opacity = 0.45 + (Math.sin(time * 2.4) + 1) * 0.16;

//           const cinematicYOffset = Math.sin(time * 0.6) * 3.5;

//           // gentle auto-orbit when the user hasn't grabbed the scene
//           if (!userInteracted) {
//             autoAngle += 0.0009;
//           }

//           const orbitRadius = Math.hypot(desiredCameraPos.x, desiredCameraPos.z);
//           const baseAngle = Math.atan2(desiredCameraPos.z, desiredCameraPos.x);
//           const angle = baseAngle + autoAngle + manualRotation.y;

//           const targetX = lookTarget.x + orbitRadius * Math.cos(angle);
//           const targetZ = lookTarget.z + orbitRadius * Math.sin(angle);
//           const targetY = desiredCameraPos.y + manualRotation.x * 80 + cinematicYOffset;

//           camera.position.x += (targetX - camera.position.x) * 0.035;
//           camera.position.y += (targetY - camera.position.y) * 0.04;
//           camera.position.z += (targetZ - camera.position.z) * 0.04;

//           lookTarget.lerp(desiredTarget, 0.06);
//           tempTarget.copy(lookTarget);
//           camera.lookAt(tempTarget);

//           renderer.render(scene, camera);
//         };

//         animate();

//         cleanupRef.current = () => {
//           mounted = false;
//           cancelAnimationFrame(animationId);
//           clearTimeout(autoTimer);
//           clearTimeout(finishTimer);

//           window.removeEventListener("resize", handleResize);
//           window.removeEventListener("pointermove", handlePointerMove);
//           window.removeEventListener("pointerup", handlePointerUp);

//           if (renderer?.domElement) {
//             renderer.domElement.removeEventListener("wheel", handleWheel);
//             renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
//           }

//           skipHandlerRef.current = null;

//           starGeometry?.dispose();
//           starMaterial?.dispose();
//           nebulaGeometry?.dispose();
//           nebulaMaterial?.dispose();
//           earthGeometry?.dispose();
//           earthMaterial?.dispose();
//           cloudGeometry?.dispose();
//           cloudMaterial?.dispose();
//           atmosphereGeometry?.dispose();
//           atmosphereMaterial?.dispose();
//           moonGeometry?.dispose();
//           moonMaterial?.dispose();
//           markerGeometry?.dispose();
//           markerMaterial?.dispose();
//           glowGeometry?.dispose();
//           glowMaterial?.dispose();
//           ringGeometry?.dispose();
//           ringMaterial?.dispose();
//           spikeGeometry?.dispose();
//           spikeMaterial?.dispose();

//           renderer?.dispose();
//           if (renderer?.domElement && container.contains(renderer.domElement)) {
//             container.removeChild(renderer.domElement);
//           }
//         };
//       } catch (err) {
//         console.error("AnimationLanding init error:", err);
//         onAnimationComplete?.();
//       }
//     };

//     initScene();

//     return () => {
//       mounted = false;
//       cleanupRef.current?.();
//       stopAmbientSound();
//     };
//   }, [onAnimationComplete]);

//   useEffect(() => {
//     if (soundOn) {
//       startAmbientSound();
//     } else {
//       stopAmbientSound();
//     }
//   }, [soundOn]);

//   const stageText = ["Deep Space", "Earth in View", "Orbital Descent", "Japan Lock", "Entering Japan"];

//   return (
//     <div
//       ref={containerRef}
//       style={{
//         position: "fixed",
//         inset: 0,
//         width: "100vw",
//         height: "100vh",
//         zIndex: 9999,
//         overflow: "hidden",
//         background: "radial-gradient(circle at top, #0b1224 0%, #060914 42%, #020308 100%)",
//         cursor: "grab",
//       }}
//     >
//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           pointerEvents: "none",
//           background: "radial-gradient(circle at center, transparent 45%, rgba(0,0,0,0.24) 100%)",
//           zIndex: 2,
//         }}
//       />

//       <div
//         style={{
//           position: "absolute",
//           top: 24,
//           left: "50%",
//           transform: "translateX(-50%)",
//           zIndex: 20,
//           width: "min(1100px, calc(100% - 24px))",
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "flex-start",
//           gap: 16,
//           flexWrap: "wrap",
//           pointerEvents: "none",
//         }}
//       >
//         <div
//           style={{
//             pointerEvents: "auto",
//             padding: "18px 22px",
//             borderRadius: 22,
//             background: "rgba(10, 14, 28, 0.42)",
//             border: "1px solid rgba(255,255,255,0.12)",
//             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//             backdropFilter: "blur(14px)",
//             maxWidth: 760,
//           }}
//         >
//           <div
//             style={{
//               display: "inline-flex",
//               alignItems: "center",
//               gap: 10,
//               padding: "8px 14px",
//               borderRadius: 999,
//               background: "rgba(255,255,255,0.05)",
//               border: "1px solid rgba(255,255,255,0.08)",
//               color: "rgba(255,255,255,0.76)",
//               fontSize: "0.78rem",
//               letterSpacing: "0.14em",
//               textTransform: "uppercase",
//               marginBottom: 14,
//             }}
//           >
//             Japan Dream Experience
//           </div>

//           <h1
//             style={{
//               margin: 0,
//               fontSize: "clamp(2.1rem, 5vw, 4.5rem)",
//               lineHeight: 1.02,
//               fontWeight: 800,
//               color: "#fff",
//               letterSpacing: "-0.03em",
//               textShadow: "0 12px 40px rgba(0,0,0,0.42)",
//             }}
//           >
//             Journey to Japan
//           </h1>

//           <p
//             style={{
//               margin: "14px 0 0",
//               color: "rgba(255,255,255,0.72)",
//               fontSize: "clamp(0.95rem, 1.6vw, 1.08rem)",
//               lineHeight: 1.6,
//               maxWidth: 720,
//             }}
//           >
//             Cinematic orbital entry into Japan with auto zoom, drag rotation,
//             wheel zoom, moon orbit, cloud layer, live stage tracking and
//             premium HUD styling.
//           </p>
//         </div>

//         <div
//           style={{
//             pointerEvents: "auto",
//             minWidth: 250,
//             padding: "16px",
//             borderRadius: 20,
//             background: "rgba(10, 14, 28, 0.42)",
//             border: "1px solid rgba(255,255,255,0.12)",
//             boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//             backdropFilter: "blur(14px)",
//             color: "#fff",
//           }}
//         >
//           <div
//             style={{
//               fontSize: "0.76rem",
//               letterSpacing: "0.14em",
//               textTransform: "uppercase",
//               color: "rgba(255,255,255,0.55)",
//               marginBottom: 12,
//             }}
//           >
//             Controls
//           </div>

//           <div
//             style={{
//               display: "grid",
//               gap: 10,
//               fontSize: "0.95rem",
//               color: "rgba(255,255,255,0.82)",
//               marginBottom: 16,
//             }}
//           >
//             <div>• Drag to rotate</div>
//             <div>• Mouse wheel to zoom stages</div>
//             <div>• Auto cinematic descent</div>
//           </div>

//           <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
//             <button onClick={() => setSoundOn((prev) => !prev)} style={glassButtonStyle}>
//               {soundOn ? "Sound: ON" : "Sound: OFF"}
//             </button>

//             <button
//               onClick={() => skipHandlerRef.current?.()}
//               style={{
//                 ...glassButtonStyle,
//                 background: "linear-gradient(135deg, rgba(88,125,255,0.35), rgba(255,96,140,0.28))",
//                 border: "1px solid rgba(255,255,255,0.16)",
//               }}
//             >
//               Skip Intro
//             </button>
//           </div>
//         </div>
//       </div>

//       <div
//         style={{
//           position: "absolute",
//           left: 24,
//           bottom: 24,
//           zIndex: 20,
//           width: "min(300px, calc(100vw - 48px))",
//           padding: "18px 18px 16px",
//           borderRadius: 22,
//           background: "rgba(10, 14, 28, 0.42)",
//           border: "1px solid rgba(255,255,255,0.12)",
//           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//           backdropFilter: "blur(14px)",
//           color: "#fff",
//         }}
//       >
//         <div
//           style={{
//             fontSize: "0.75rem",
//             letterSpacing: "0.14em",
//             textTransform: "uppercase",
//             color: "rgba(255,255,255,0.55)",
//             marginBottom: 12,
//           }}
//         >
//           Flight Status
//         </div>

//         <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
//           <Stat label="Target" value="Japan" />
//           <Stat label="Mode" value="Cinematic" />
//           <Stat label="Orbit" value="Active" />
//           <Stat label="Marker" value="Locked" />
//         </div>

//         <div style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>
//           Premium orbital intro sequence with guided approach, target locking,
//           Earth cloud layer and atmospheric reveal.
//         </div>
//       </div>

//       <div
//         style={{
//           position: "absolute",
//           bottom: 24,
//           left: "50%",
//           transform: "translateX(-50%)",
//           zIndex: 20,
//           minWidth: "min(520px, calc(100vw - 48px))",
//           maxWidth: "calc(100vw - 48px)",
//           padding: "18px 22px",
//           borderRadius: 22,
//           background: "rgba(10, 14, 28, 0.42)",
//           border: "1px solid rgba(255,255,255,0.12)",
//           boxShadow: "0 12px 40px rgba(0,0,0,0.32)",
//           backdropFilter: "blur(14px)",
//           color: "#fff",
//           textAlign: "center",
//         }}
//       >
//         <div
//           style={{
//             fontSize: "0.76rem",
//             letterSpacing: "0.14em",
//             textTransform: "uppercase",
//             color: "rgba(255,255,255,0.55)",
//             marginBottom: 8,
//           }}
//         >
//           Current Stage
//         </div>

//         <div style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)", fontWeight: 700, marginBottom: 14 }}>
//           {stageText[zoomStage]}
//         </div>

//         <div
//           style={{
//             height: 6,
//             borderRadius: 999,
//             background: "rgba(255,255,255,0.08)",
//             overflow: "hidden",
//             marginBottom: 12,
//           }}
//         >
//           <div
//             style={{
//               width: `${((zoomStage + 1) / stageText.length) * 100}%`,
//               height: "100%",
//               borderRadius: 999,
//               background: "linear-gradient(90deg, #5ea3ff 0%, #7b8cff 42%, #ff6f8f 100%)",
//               boxShadow: "0 0 24px rgba(123,140,255,0.35)",
//               transition: "width 0.5s ease",
//             }}
//           />
//         </div>

//         <div
//           style={{
//             display: "flex",
//             justifyContent: "center",
//             gap: 10,
//             flexWrap: "wrap",
//             fontSize: "0.88rem",
//             color: "rgba(255,255,255,0.7)",
//           }}
//         >
//           <span>Auto Zoom</span>
//           <span>•</span>
//           <span>Wheel Control</span>
//           <span>•</span>
//           <span>Drag Rotate</span>
//         </div>
//       </div>

//       <div
//         style={{
//           position: "absolute",
//           inset: 0,
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           zIndex: 18,
//           pointerEvents: "none",
//           opacity: showJapanReveal ? 1 : 0,
//           transform: showJapanReveal ? "scale(1)" : "scale(0.94)",
//           transition: "all 900ms ease",
//         }}
//       >
//         <div
//           style={{
//             textAlign: "center",
//             padding: "24px 30px",
//             borderRadius: 28,
//             background: "rgba(10, 14, 28, 0.24)",
//             backdropFilter: "blur(8px)",
//           }}
//         >
//           <div
//             style={{
//               fontSize: "0.88rem",
//               letterSpacing: "0.18em",
//               textTransform: "uppercase",
//               color: "rgba(255,255,255,0.7)",
//               marginBottom: 12,
//             }}
//           >
//             Destination Locked
//           </div>

//           <div
//             style={{
//               fontSize: "clamp(2.8rem, 8vw, 6rem)",
//               fontWeight: 900,
//               letterSpacing: "-0.05em",
//               color: "#ffffff",
//               textShadow: "0 0 18px rgba(255,255,255,0.2), 0 0 40px rgba(88,125,255,0.22), 0 0 60px rgba(255,96,140,0.18)",
//             }}
//           >
//             JAPAN
//           </div>

//           <div style={{ marginTop: 10, fontSize: "1rem", color: "rgba(255,255,255,0.72)" }}>
//             Entering dream trajectory...
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function Stat({ label, value }) {
//   return (
//     <div
//       style={{
//         padding: "12px 12px",
//         borderRadius: 16,
//         background: "rgba(255,255,255,0.04)",
//         border: "1px solid rgba(255,255,255,0.08)",
//       }}
//     >
//       <div
//         style={{
//           fontSize: "0.72rem",
//           letterSpacing: "0.12em",
//           textTransform: "uppercase",
//           color: "rgba(255,255,255,0.52)",
//           marginBottom: 6,
//         }}
//       >
//         {label}
//       </div>
//       <div style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{value}</div>
//     </div>
//   );
// }

// const glassButtonStyle = {
//   appearance: "none",
//   border: "1px solid rgba(255,255,255,0.12)",
//   background: "rgba(255,255,255,0.06)",
//   color: "#fff",
//   padding: "10px 14px",
//   borderRadius: 14,
//   fontSize: "0.92rem",
//   fontWeight: 600,
//   cursor: "pointer",
//   transition: "all 0.25s ease",
//   backdropFilter: "blur(8px)",
// };