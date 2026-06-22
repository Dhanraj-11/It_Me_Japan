// "use client";

// import { Canvas, useFrame } from "@react-three/fiber";
// import { OrbitControls, Float, Stars } from "@react-three/drei";
// import { useMemo, useRef } from "react";
// import * as THREE from "three";

// function Earth() {
//   const earthRef = useRef();
//   const cloudsRef = useRef();
//   const ringRef = useRef();

//   useFrame((state, delta) => {
//     if (earthRef.current) earthRef.current.rotation.y += delta * 0.22;
//     if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.28;
//     if (ringRef.current) ringRef.current.rotation.z += delta * 0.08;
//   });

//   const earthTexture = useMemo(() => {
//     const canvas = document.createElement("canvas");
//     canvas.width = 1024;
//     canvas.height = 512;
//     const ctx = canvas.getContext("2d");

//     // ocean
//     const ocean = ctx.createLinearGradient(0, 0, 1024, 512);
//     ocean.addColorStop(0, "#0b2d73");
//     ocean.addColorStop(0.5, "#1d4ed8");
//     ocean.addColorStop(1, "#0f3ea8");
//     ctx.fillStyle = ocean;
//     ctx.fillRect(0, 0, 1024, 512);

//     // land
//     const landColors = ["#3bb273", "#65c466", "#2f855a"];
//     for (let i = 0; i < 28; i++) {
//       ctx.beginPath();
//       const x = Math.random() * 1024;
//       const y = Math.random() * 512;
//       const w = 70 + Math.random() * 140;
//       const h = 35 + Math.random() * 90;
//       ctx.ellipse(x, y, w, h, Math.random() * Math.PI, 0, Math.PI * 2);
//       ctx.fillStyle = landColors[i % landColors.length];
//       ctx.globalAlpha = 0.85;
//       ctx.fill();
//       ctx.globalAlpha = 1;
//     }

//     // soft clouds painted into base texture
//     for (let i = 0; i < 40; i++) {
//       ctx.beginPath();
//       const x = Math.random() * 1024;
//       const y = Math.random() * 512;
//       const r = 20 + Math.random() * 55;
//       ctx.fillStyle = "rgba(255,255,255,0.08)";
//       ctx.arc(x, y, r, 0, Math.PI * 2);
//       ctx.fill();
//     }

//     const tex = new THREE.CanvasTexture(canvas);
//     tex.wrapS = THREE.RepeatWrapping;
//     tex.wrapT = THREE.RepeatWrapping;
//     return tex;
//   }, []);

//   const cloudTexture = useMemo(() => {
//     const canvas = document.createElement("canvas");
//     canvas.width = 1024;
//     canvas.height = 512;
//     const ctx = canvas.getContext("2d");

//     ctx.clearRect(0, 0, 1024, 512);
//     for (let i = 0; i < 65; i++) {
//       ctx.beginPath();
//       const x = Math.random() * 1024;
//       const y = Math.random() * 512;
//       const rx = 18 + Math.random() * 70;
//       const ry = 8 + Math.random() * 28;
//       ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
//       ctx.fillStyle = "rgba(255,255,255,0.45)";
//       ctx.fill();
//     }

//     const tex = new THREE.CanvasTexture(canvas);
//     tex.wrapS = THREE.RepeatWrapping;
//     tex.wrapT = THREE.RepeatWrapping;
//     return tex;
//   }, []);

//   return (
//     <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.45}>
//       <group position={[2.8, -0.2, 0]}>
//         {/* Earth */}
//         <mesh ref={earthRef} castShadow receiveShadow>
//           <sphereGeometry args={[1.45, 128, 128]} />
//           <meshStandardMaterial
//             map={earthTexture}
//             roughness={0.95}
//             metalness={0.02}
//           />
//         </mesh>

//         {/* Clouds */}
//         <mesh ref={cloudsRef}>
//           <sphereGeometry args={[1.5, 96, 96]} />
//           <meshStandardMaterial
//             map={cloudTexture}
//             transparent
//             opacity={0.34}
//             depthWrite={false}
//           />
//         </mesh>

//         {/* Atmosphere glow */}
//         <mesh>
//           <sphereGeometry args={[1.6, 64, 64]} />
//           <meshBasicMaterial
//             color="#67b7ff"
//             transparent
//             opacity={0.12}
//             side={THREE.BackSide}
//           />
//         </mesh>

//         {/* Ring */}
//         <mesh ref={ringRef} rotation={[-0.55, 0.35, 0.25]}>
//           <torusGeometry args={[2.15, 0.025, 16, 220]} />
//           <meshBasicMaterial color="#8fd3ff" transparent opacity={0.42} />
//         </mesh>
//       </group>
//     </Float>
//   );
// }

// function Sun() {
//   const sunRef = useRef();
//   const glowRef = useRef();

//   useFrame((state, delta) => {
//     if (sunRef.current) sunRef.current.rotation.y += delta * 0.1;
//     if (glowRef.current) {
//       const t = state.clock.elapsedTime;
//       const s = 1 + Math.sin(t * 1.6) * 0.04;
//       glowRef.current.scale.set(s, s, s);
//     }
//   });

//   return (
//     <group position={[-4.6, 2.1, -2]}>
//       {/* main sun */}
//       <mesh ref={sunRef}>
//         <sphereGeometry args={[1.15, 64, 64]} />
//         <meshStandardMaterial
//           color="#FDB813"
//           emissive="#ff9f1a"
//           emissiveIntensity={2.5}
//           toneMapped={false}
//         />
//       </mesh>

//       {/* inner hot glow */}
//       <mesh>
//         <sphereGeometry args={[1.28, 64, 64]} />
//         <meshBasicMaterial color="#ffb347" transparent opacity={0.22} />
//       </mesh>

//       {/* outer glow */}
//       <mesh ref={glowRef}>
//         <sphereGeometry args={[1.55, 64, 64]} />
//         <meshBasicMaterial color="#ffd27a" transparent opacity={0.12} />
//       </mesh>

//       {/* point light from sun */}
//       <pointLight
//         position={[0, 0, 0]}
//         intensity={3.2}
//         distance={24}
//         color="#ffd27a"
//       />
//     </group>
//   );
// }

// function FloatingParticles() {
//   const points = useMemo(() => {
//     const arr = [];
//     for (let i = 0; i < 120; i++) {
//       arr.push([
//         (Math.random() - 0.5) * 16,
//         (Math.random() - 0.5) * 10,
//         (Math.random() - 0.5) * 10,
//       ]);
//     }
//     return arr;
//   }, []);

//   return (
//     <>
//       {points.map((p, i) => (
//         <mesh key={i} position={p}>
//           <sphereGeometry args={[0.02, 10, 10]} />
//           <meshBasicMaterial
//             color={i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#7dd3fc" : "#fda4af"}
//             transparent
//             opacity={0.7}
//           />
//         </mesh>
//       ))}
//     </>
//   );
// }

// export default function HeroScene() {
//   return (
//     <div className="hero-scene-canvas">
//       <Canvas
//         camera={{ position: [0, 0.4, 8], fov: 48 }}
//         dpr={[1, 1.8]}
//         gl={{ antialias: true, alpha: true }}
//       >
//         {/* lights */}
//         <ambientLight intensity={0.35} />
//         <directionalLight position={[4, 5, 3]} intensity={1.1} color="#dbeafe" />
//         <directionalLight position={[-4, 2, 2]} intensity={0.45} color="#93c5fd" />

//         {/* scene */}
//         <Stars radius={80} depth={40} count={2500} factor={4} saturation={0} fade speed={0.8} />
//         <Sun />
//         <Earth />
//         <FloatingParticles />

//         {/* user can move background */}
//         <OrbitControls
//           enableZoom={false}
//           enablePan={false}
//           autoRotate={false}
//           rotateSpeed={0.55}
//           minPolarAngle={Math.PI / 2.8}
//           maxPolarAngle={Math.PI / 1.8}
//         />
//       </Canvas>
//     </div>
//   );
// }

























"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Float } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Earth() {
  const earthRef = useRef();
  const cloudsRef = useRef();
  const ringRef = useRef();

  useFrame((state, delta) => {
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.22;
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.28;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.15;
  });

  return (
    <group position={[2.4, 0.2, 0]}>
      {/* Earth */}
      <mesh ref={earthRef} castShadow receiveShadow>
        <sphereGeometry args={[1.35, 64, 64]} />
        <meshStandardMaterial
          color="#2f7de1"
          roughness={0.9}
          metalness={0.05}
          emissive="#0a2345"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Light land glow layer */}
      <mesh ref={cloudsRef} scale={1.03}>
        <sphereGeometry args={[1.35, 64, 64]} />
        <meshStandardMaterial
          color="#7ed957"
          transparent
          opacity={0.14}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Outer atmosphere */}
      <mesh scale={1.12}>
        <sphereGeometry args={[1.35, 64, 64]} />
        <meshBasicMaterial
          color="#7ec8ff"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Orbit ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.8, 0, 0]}>
        <torusGeometry args={[2.15, 0.02, 16, 200]} />
        <meshStandardMaterial
          color="#8fd3ff"
          emissive="#4aa8ff"
          emissiveIntensity={0.7}
        />
      </mesh>
    </group>
  );
}

function Moon() {
  const moonRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (moonRef.current) {
      moonRef.current.position.x = 2.4 + Math.cos(t * 0.6) * 2.8;
      moonRef.current.position.z = Math.sin(t * 0.6) * 2.2;
      moonRef.current.position.y = 0.3 + Math.sin(t * 1.4) * 0.25;
      moonRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={moonRef}>
      <sphereGeometry args={[0.24, 32, 32]} />
      <meshStandardMaterial
        color="#f8fafc"
        emissive="#dbeafe"
        emissiveIntensity={0.18}
        roughness={0.95}
      />
    </mesh>
  );
}

/* ONLY ADDED THIS SUN COMPONENT */
function Sun() {
  const sunRef = useRef();
  const glowRef = useRef();

  useFrame((state, delta) => {
    if (sunRef.current) sunRef.current.rotation.y += delta * 0.08;
    if (glowRef.current) glowRef.current.rotation.y -= delta * 0.04;
  });

  return (
    <group position={[-4.8, 2.1, -2.8]}>
      {/* main sun */}
      <mesh ref={sunRef}>
        <sphereGeometry args={[0.95, 64, 64]} />
        <meshStandardMaterial
          color="#ffd36b"
          emissive="#ff9f1a"
          emissiveIntensity={2.2}
          roughness={0.7}
          metalness={0}
        />
      </mesh>

      {/* outer glow */}
      <mesh ref={glowRef} scale={1.45}>
        <sphereGeometry args={[0.95, 48, 48]} />
        <meshBasicMaterial
          color="#ffb347"
          transparent
          opacity={0.22}
          side={THREE.BackSide}
        />
      </mesh>

      {/* stronger light from sun */}
      <pointLight position={[0, 0, 0]} intensity={4.5} color="#ffb347" distance={30} />
    </group>
  );
}

function FloatingParticles() {
  const particlesRef = useRef();

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <group ref={particlesRef}>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const radius = 4 + (i % 3) * 0.6;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = ((i % 6) - 3) * 0.35;

        return (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshBasicMaterial color="#9bd1ff" />
          </mesh>
        );
      })}
    </group>
  );
}

export default function HeroScene() {
  return (
    <div className="hero-scene-canvas">
      <Canvas camera={{ position: [0, 0.4, 7], fov: 50 }} dpr={[1, 2]}>
        {/* lights */}
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-5, 2, 3]} intensity={2} color="#60a5fa" />
        <pointLight position={[4, -2, -2]} intensity={1.3} color="#f59e0b" />

        {/* stars */}
        <Stars
          radius={120}
          depth={60}
          count={4000}
          factor={4}
          saturation={0}
          fade
          speed={0.7}
        />

        {/* ADDED SUN ONLY */}
        <Float speed={0.8} rotationIntensity={0.08} floatIntensity={0.18}>
          <Sun />
        </Float>

        {/* floating earth */}
        <Float speed={1.3} rotationIntensity={0.15} floatIntensity={0.45}>
          <Earth />
        </Float>

        <Moon />
        <FloatingParticles />

        {/* User can move the 3D background */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.35}
          minPolarAngle={Math.PI / 2.4}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>
    </div>
  );
}









































// "use client";

// import { Canvas, useFrame } from "@react-three/fiber";
// import { OrbitControls, Stars, Float } from "@react-three/drei";
// import { useRef } from "react";
// import * as THREE from "three";

// function Earth() {
//   const earthRef = useRef();
//   const cloudsRef = useRef();
//   const ringRef = useRef();

//   useFrame((state, delta) => {
//     if (earthRef.current) earthRef.current.rotation.y += delta * 0.22;
//     if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.28;
//     if (ringRef.current) ringRef.current.rotation.z += delta * 0.15;
//   });

//   return (
//     <group position={[2.4, 0.2, 0]}>
//       {/* Earth */}
//       <mesh ref={earthRef} castShadow receiveShadow>
//         <sphereGeometry args={[1.35, 64, 64]} />
//         <meshStandardMaterial
//           color="#2f7de1"
//           roughness={0.9}
//           metalness={0.05}
//           emissive="#0a2345"
//           emissiveIntensity={0.25}
//         />
//       </mesh>

//       {/* Light land glow layer */}
//       <mesh ref={cloudsRef} scale={1.03}>
//         <sphereGeometry args={[1.35, 64, 64]} />
//         <meshStandardMaterial
//           color="#7ed957"
//           transparent
//           opacity={0.14}
//           roughness={1}
//           metalness={0}
//         />
//       </mesh>

//       {/* Outer atmosphere */}
//       <mesh scale={1.12}>
//         <sphereGeometry args={[1.35, 64, 64]} />
//         <meshBasicMaterial
//           color="#7ec8ff"
//           transparent
//           opacity={0.08}
//           side={THREE.BackSide}
//         />
//       </mesh>

//       {/* Orbit ring */}
//       <mesh ref={ringRef} rotation={[Math.PI / 2.8, 0, 0]}>
//         <torusGeometry args={[2.15, 0.02, 16, 200]} />
//         <meshStandardMaterial
//           color="#8fd3ff"
//           emissive="#4aa8ff"
//           emissiveIntensity={0.7}
//         />
//       </mesh>
//     </group>
//   );
// }

// function Moon() {
//   const moonRef = useRef();

//   useFrame((state) => {
//     const t = state.clock.getElapsedTime();
//     if (moonRef.current) {
//       moonRef.current.position.x = 2.4 + Math.cos(t * 0.6) * 2.8;
//       moonRef.current.position.z = Math.sin(t * 0.6) * 2.2;
//       moonRef.current.position.y = 0.3 + Math.sin(t * 1.4) * 0.25;
//       moonRef.current.rotation.y += 0.01;
//     }
//   });

//   return (
//     <mesh ref={moonRef}>
//       <sphereGeometry args={[0.24, 32, 32]} />
//       <meshStandardMaterial
//         color="#f8fafc"
//         emissive="#dbeafe"
//         emissiveIntensity={0.18}
//         roughness={0.95}
//       />
//     </mesh>
//   );
// }

// function FloatingParticles() {
//   const particlesRef = useRef();

//   useFrame((state) => {
//     if (particlesRef.current) {
//       particlesRef.current.rotation.y = state.clock.elapsedTime * 0.03;
//     }
//   });

//   return (
//     <group ref={particlesRef}>
//       {Array.from({ length: 18 }).map((_, i) => {
//         const angle = (i / 18) * Math.PI * 2;
//         const radius = 4 + (i % 3) * 0.6;
//         const x = Math.cos(angle) * radius;
//         const z = Math.sin(angle) * radius;
//         const y = ((i % 6) - 3) * 0.35;

//         return (
//           <mesh key={i} position={[x, y, z]}>
//             <sphereGeometry args={[0.035, 12, 12]} />
//             <meshBasicMaterial color="#9bd1ff" />
//           </mesh>
//         );
//       })}
//     </group>
//   );
// }

// export default function HeroScene() {
//   return (
//     <div className="hero-scene-canvas">
//       <Canvas
//         camera={{ position: [0, 0.4, 7], fov: 50 }}
//         dpr={[1, 2]}
//       >
//         {/* lights */}
//         <ambientLight intensity={1.2} />
//         <directionalLight position={[5, 5, 5]} intensity={2.2} color="#ffffff" />
//         <pointLight position={[-5, 2, 3]} intensity={2} color="#60a5fa" />
//         <pointLight position={[4, -2, -2]} intensity={1.3} color="#f59e0b" />

//         {/* stars */}
//         <Stars
//           radius={120}
//           depth={60}
//           count={4000}
//           factor={4}
//           saturation={0}
//           fade
//           speed={0.7}
//         />

//         {/* floating earth */}
//         <Float speed={1.3} rotationIntensity={0.15} floatIntensity={0.45}>
//           <Earth />
//         </Float>

//         <Moon />
//         <FloatingParticles />

//         {/* User can move the 3D background */}
//         <OrbitControls
//           enableZoom={false}
//           enablePan={false}
//           autoRotate
//           autoRotateSpeed={0.35}
//           minPolarAngle={Math.PI / 2.4}
//           maxPolarAngle={Math.PI / 1.7}
//         />
//       </Canvas>
//     </div>
//   );
// }




























