import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';

/**
 * Light decorative scene: resin-inspired hearts, gems, a gold ring and a little
 * flower, all procedural (no model downloads), floating gently behind the hero.
 */

const mouse = { x: 0, y: 0 };

function useHeartGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.9);
    s.bezierCurveTo(-0.15, -0.65, -1, -0.25, -1, 0.3);
    s.bezierCurveTo(-1, 0.75, -0.6, 1, -0.3, 1);
    s.bezierCurveTo(-0.1, 1, 0, 0.85, 0, 0.7);
    s.bezierCurveTo(0, 0.85, 0.1, 1, 0.3, 1);
    s.bezierCurveTo(0.6, 1, 1, 0.75, 1, 0.3);
    s.bezierCurveTo(1, -0.25, 0.15, -0.65, 0, -0.9);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.16,
      bevelSegments: 8,
      curveSegments: 32,
    });
    g.center();
    return g;
  }, []);
}

function ResinMaterial({ color, lite }) {
  return lite ? (
    <meshPhysicalMaterial color={color} roughness={0.15} clearcoat={1} clearcoatRoughness={0.05} sheen={0.5} sheenColor="#fff" />
  ) : (
    <meshPhysicalMaterial
      color={color}
      transmission={0.92}
      thickness={1.2}
      roughness={0.08}
      ior={1.5}
      clearcoat={1}
      clearcoatRoughness={0.05}
      attenuationColor={color}
      attenuationDistance={1.6}
      iridescence={0.35}
    />
  );
}

function Heart({ position, color, scale = 1, lite, speed = 1 }) {
  const geo = useHeartGeometry();
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.25 * speed;
  });
  return (
    <Float speed={1.4 * speed} rotationIntensity={0.5} floatIntensity={1.2}>
      <mesh ref={ref} geometry={geo} position={position} scale={scale} rotation={[0.2, 0, -0.2]}>
        <ResinMaterial color={color} lite={lite} />
      </mesh>
    </Float>
  );
}

function Gem({ position, color, scale = 1, lite }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.x += dt * 0.18;
      ref.current.rotation.y += dt * 0.22;
    }
  });
  return (
    <Float speed={1.2} rotationIntensity={0.6} floatIntensity={1.4}>
      <mesh ref={ref} position={position} scale={scale}>
        <icosahedronGeometry args={[0.7, 0]} />
        <ResinMaterial color={color} lite={lite} />
      </mesh>
    </Float>
  );
}

function GoldRing({ position, scale = 1 }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.35;
  });
  return (
    <Float speed={1} rotationIntensity={0.8} floatIntensity={1}>
      <mesh ref={ref} position={position} scale={scale} rotation={[1.1, 0.2, 0]}>
        <torusGeometry args={[0.75, 0.13, 32, 96]} />
        <meshStandardMaterial color="#C5A46D" metalness={1} roughness={0.22} />
      </mesh>
    </Float>
  );
}

function Flower({ position, scale = 1 }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.2;
  });
  return (
    <Float speed={1.3} rotationIntensity={0.4} floatIntensity={1.3}>
      <group ref={ref} position={position} scale={scale} rotation={[0.5, -0.3, 0]}>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]} rotation={[0, 0, a]} scale={[0.6, 0.32, 0.16]}>
              <sphereGeometry args={[0.7, 24, 16]} />
              <meshPhysicalMaterial color="#E8B4B2" roughness={0.6} sheen={1} sheenColor="#fff2ef" sheenRoughness={0.4} />
            </mesh>
          );
        })}
        <mesh scale={0.3}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#C5A46D" metalness={0.4} roughness={0.35} />
        </mesh>
      </group>
    </Float>
  );
}

/** Places children at a fraction of the visible area (fx, fy in -1…1), so nothing is clipped on any screen shape. */
function Spot({ fx, fy, z = 0, children }) {
  const { viewport } = useThree();
  const v = viewport.getCurrentViewport(undefined, [0, 0, z]);
  return <group position={[(fx * v.width) / 2, (fy * v.height) / 2, z]}>{children}</group>;
}

function Rig() {
  useFrame((state) => {
    const cam = state.camera;
    cam.position.x += (mouse.x * 0.6 - cam.position.x) * 0.04;
    cam.position.y += (-mouse.y * 0.4 - cam.position.y) * 0.04;
    cam.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ mobile = false }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => {
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
    };
  }, []);

  const lite = mobile;

  return (
    <div ref={wrap} className="hero-scene" aria-hidden="true">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 10], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff6ea" />
        <directionalLight position={[-6, -2, 3]} intensity={0.6} color="#EBCBC8" />
        <Environment resolution={64} frames={1}>
          <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[10, 3, 1]} color="#fff4e6" />
          <Lightformer intensity={1.2} position={[-5, 0, 2]} scale={[3, 6, 1]} color="#EBCBC8" />
          <Lightformer intensity={1} position={[5, -1, 2]} scale={[3, 6, 1]} color="#A6B39B" />
        </Environment>

        {mobile ? (
          <>
            {/* phones: small pieces tucked along the edges, clear of the headline */}
            <Spot fx={0.84} fy={0.9}><Heart position={[0, 0, 0]} color="#E7A9AB" scale={0.24} lite /></Spot>
            <Spot fx={-0.88} fy={0.36}><Gem position={[0, 0, 0]} color="#B7C4A8" scale={0.22} lite /></Spot>
            <Spot fx={0.88} fy={-0.1}><GoldRing position={[0, 0, 0]} scale={0.26} /></Spot>
            <Spot fx={-0.84} fy={-0.5}><Flower position={[0, 0, 0]} scale={0.27} /></Spot>
            <Spot fx={0.7} fy={-0.86}><Heart position={[0, 0, 0]} color="#D9A15F" scale={0.26} lite speed={0.7} /></Spot>
          </>
        ) : (
          <>
            <Spot fx={-0.95} fy={0.3}><Heart position={[0, 0, 0]} color="#E7A9AB" scale={0.48} lite={lite} /></Spot>
            <Spot fx={0.88} fy={-0.74}><Heart position={[0, 0, 0]} color="#D9A15F" scale={0.56} lite={lite} speed={0.7} /></Spot>
            <Spot fx={-0.74} fy={-0.76}><Gem position={[0, 0, 0]} color="#B7C4A8" scale={0.6} lite={lite} /></Spot>
            <Spot fx={0.1} fy={0.72} z={-1}><Gem position={[0, 0, 0]} color="#EBCBC8" scale={0.46} lite={lite} /></Spot>
            <Spot fx={0.04} fy={-0.76}><GoldRing position={[0, 0, 0]} scale={0.6} /></Spot>
            <Spot fx={0.9} fy={0.6}><Flower position={[0, 0, 0]} scale={0.62} /></Spot>
          </>
        )}
        <Rig />
      </Canvas>
    </div>
  );
}
