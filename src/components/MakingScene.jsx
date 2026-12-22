import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';

/**
 * "The Making": a scroll-driven, fully procedural 3D illustration of how pieces
 * take shape. No models or textures are downloaded.
 *
 *   0.00–0.30  Shape   a pipe-cleaner flower is twisted into being, loop by loop
 *   0.30–0.56  Pour    resin is poured into a heart mould, little flowers set inside
 *   0.56–0.80  Finish  the heart is released, polished and fitted with a keyring
 *   0.80–1.00  Gift    both pieces come together, ready to be given
 *
 * progressRef.current (0–1) is written by the section (scroll position, or the
 * chosen step when reduced motion is on).
 */

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const outBack = (t) => {
  const c = 1.9;
  return t <= 0 ? 0 : 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const lerp = (a, b, t) => a + (b - a) * t;

/* ── shared state for one frame ─────────────────────────────────────── */

function useDirector(progressRef, reduced) {
  const state = useRef({ p: progressRef.current, t: 0 });
  useFrame((_, dt) => {
    const s = state.current;
    const target = progressRef.current;
    s.p = reduced ? target : s.p + (target - s.p) * (1 - Math.exp(-dt * 7));
    if (!reduced) s.t += dt;
  }, -1); // runs before every other frame callback
  return state;
}

/* ── geometry helpers ───────────────────────────────────────────────── */

function heartShape(k = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9 * k);
  s.bezierCurveTo(-0.15 * k, -0.65 * k, -1 * k, -0.25 * k, -1 * k, 0.3 * k);
  s.bezierCurveTo(-1 * k, 0.75 * k, -0.6 * k, 1 * k, -0.3 * k, 1 * k);
  s.bezierCurveTo(-0.1 * k, 1 * k, 0, 0.85 * k, 0, 0.7 * k);
  s.bezierCurveTo(0, 0.85 * k, 0.1 * k, 1 * k, 0.3 * k, 1 * k);
  s.bezierCurveTo(0.6 * k, 1 * k, 1 * k, 0.75 * k, 1 * k, 0.3 * k);
  s.bezierCurveTo(1 * k, -0.25 * k, 0.15 * k, -0.65 * k, 0, -0.9 * k);
  return s;
}

/** A teardrop loop, like one twisted pipe-cleaner petal. Base at the origin, tip along +y. */
function petalCurve(L, W, cup = 0.18) {
  const pts = [];
  const N = 48;
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * Math.PI * 2;
    const y = (L * (1 - Math.cos(t))) / 2;
    const x = W * Math.sin(t) * (1 - Math.cos(t)) * 0.45;
    pts.push(new THREE.Vector3(x, y, cup * (y / L) ** 2));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** Velvety pile texture used as a bump map so tubes read as fuzzy pipe cleaner. */
function useFuzz() {
  return useMemo(() => {
    const S = 64;
    const data = new Uint8Array(S * S * 4);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const v = 128 + 70 * Math.sin(((x * 5) / S + (y * 2) / S) * Math.PI * 2) + (Math.random() - 0.5) * 140;
        const i = (y * S + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = Math.max(0, Math.min(255, v));
        data[i + 3] = 255;
      }
    const tex = new THREE.DataTexture(data, S, S);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 1);
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function PipeMaterial({ color, sheen = '#fff', fuzz }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={0.95}
      sheen={1}
      sheenColor={sheen}
      sheenRoughness={0.45}
      bumpMap={fuzz}
      bumpScale={3}
    />
  );
}

/** A tube that "draws itself" from 0 → 1 along its length. */
function DrawnTube({ curve, radius = 0.05, segments = 140, amount, color, sheen, fuzz, ...props }) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, segments, radius, 10, false), [curve, segments, radius]);
  const ref = useRef();
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(() => {
    const t = amount();
    const total = geo.index.count;
    const n = Math.floor((total * t) / 6) * 6;
    geo.setDrawRange(0, n);
    if (ref.current) ref.current.visible = n > 0;
  });
  return (
    <mesh ref={ref} geometry={geo} {...props}>
      <PipeMaterial color={color} sheen={sheen} fuzz={fuzz} />
    </mesh>
  );
}

/* ── stage 1: the pipe-cleaner flower ───────────────────────────────── */

const PETALS = 6;

function PipeFlower({ dir, narrow }) {
  const fuzz = useFuzz();
  const group = useRef();
  const centre = useRef();
  const petal = useMemo(() => petalCurve(1.05, 0.95), []);
  const leaf = useMemo(() => petalCurve(0.8, 0.7, 0.1), []);
  const stem = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12, -2.3, -0.05),
        new THREE.Vector3(-0.08, -1.5, 0),
        new THREE.Vector3(0.06, -0.7, 0),
        new THREE.Vector3(0, -0.05, 0),
      ]),
    [],
  );

  const s1 = () => seg(dir.current.p, 0.02, 0.24);

  useFrame(() => {
    const { p, t } = dir.current;
    const g = group.current;
    if (!g) return;
    // centre stage → aside while resin is worked → back for the finale
    const away = smooth(seg(p, 0.27, 0.35));
    const back = smooth(seg(p, 0.8, 0.92));
    const fx = narrow ? -0.75 : -1.35;
    const fy = narrow ? 0.95 : 0.25;
    const fs = narrow ? 0.62 : 0.78;
    g.position.x = lerp(lerp(0, -4.2, away), fx, back);
    g.position.y = lerp(lerp(0.15, 0.4, away), fy, back);
    const sc = lerp(lerp(1, 0.6, away), fs, back);
    g.scale.setScalar(sc);
    g.visible = away < 1 || back > 0;
    g.rotation.y = Math.sin(t * 0.6) * 0.35 + (1 - s1()) * 0.6;
    g.rotation.x = -0.12;
    const c = outBack(seg(s1(), 0.86, 1));
    if (centre.current) centre.current.scale.setScalar(Math.max(0.0001, c * 0.3));
  });

  return (
    <group ref={group}>
      <DrawnTube curve={stem} radius={0.055} segments={80} amount={() => seg(s1(), 0, 0.16)} color="#6E9B58" sheen="#cfe3bf" fuzz={fuzz} />
      <DrawnTube
        curve={leaf}
        radius={0.045}
        segments={90}
        amount={() => seg(s1(), 0.1, 0.24)}
        color="#7FAA63"
        sheen="#d9ecc9"
        fuzz={fuzz}
        position={[0.02, -1.35, 0]}
        rotation={[0, 0, -1.05]}
      />
      {Array.from({ length: PETALS }, (_, i) => (
        <DrawnTube
          key={i}
          curve={petal}
          radius={0.05}
          amount={() => seg(s1(), 0.2 + i * 0.11, 0.36 + i * 0.11)}
          color={i % 2 ? '#E88FA6' : '#F2A7B8'}
          sheen="#ffe3ea"
          fuzz={fuzz}
          rotation={[0, 0, (i / PETALS) * Math.PI * 2]}
        />
      ))}
      <mesh ref={centre} scale={0.0001}>
        <sphereGeometry args={[1, 28, 20]} />
        <PipeMaterial color="#F2C649" sheen="#fff3c4" fuzz={fuzz} />
      </mesh>
    </group>
  );
}

/* ── stage 2 & 3: resin heart ───────────────────────────────────────── */

function ResinMaterial({ lite }) {
  return lite ? (
    <meshPhysicalMaterial
      color="#F3BACB"
      transparent
      opacity={0.84}
      roughness={0.06}
      clearcoat={1}
      clearcoatRoughness={0.04}
      sheen={0.4}
      sheenColor="#fff"
    />
  ) : (
    <meshPhysicalMaterial
      color="#F7CFDA"
      transmission={0.9}
      thickness={0.9}
      roughness={0.05}
      ior={1.5}
      clearcoat={1}
      clearcoatRoughness={0.04}
      attenuationColor="#E79AAE"
      attenuationDistance={1.4}
      iridescence={0.25}
    />
  );
}

/** A tiny pressed flower that gets set inside the resin. */
function PressedFlower({ position, color, scale, grow }) {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.scale.setScalar(Math.max(0.0001, outBack(grow()) * scale));
  });
  return (
    <group ref={ref} position={position} scale={0.0001}>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} rotation={[0, 0, a]} scale={[0.55, 0.32, 0.08]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        );
      })}
      <mesh scale={0.28}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#E9B949" roughness={0.5} />
      </mesh>
    </group>
  );
}

const MOULD_Y = -0.9;
const HEART_K = 0.82;
const FILL_DEPTH = 0.36;
const BASE = 0.07;

function ResinStation({ dir, lite, narrow }) {
  const mould = useRef();
  const resin = useRef();
  const fill = useRef();
  const pivot = useRef();
  const cup = useRef();
  const stream = useRef();
  const ring = useRef();
  const sweep = useRef();

  const geos = useMemo(() => {
    const outer = heartShape(HEART_K * 1.24);
    outer.holes.push(heartShape(HEART_K));
    const wall = new THREE.ExtrudeGeometry(outer, { depth: FILL_DEPTH + 0.1, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 40 });
    const base = new THREE.ExtrudeGeometry(heartShape(HEART_K * 1.24), { depth: BASE, bevelEnabled: false, curveSegments: 40 });
    const heart = new THREE.ExtrudeGeometry(heartShape(HEART_K * 0.985), {
      depth: FILL_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 6,
      curveSegments: 48,
    });
    const cupGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0),
        new THREE.Vector2(0.28, 0),
        new THREE.Vector2(0.31, 0.04),
        new THREE.Vector2(0.34, 0.7),
        new THREE.Vector2(0.36, 0.72),
        new THREE.Vector2(0.33, 0.72),
        new THREE.Vector2(0.3, 0.06),
        new THREE.Vector2(0.0, 0.06),
      ],
      40,
    );
    const streamGeo = new THREE.CylinderGeometry(1, 0.7, 1, 16, 1, true);
    streamGeo.translate(0, -0.5, 0); // hang from the lip
    return { wall, base, heart, cupGeo, streamGeo };
  }, []);
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos]);

  useFrame(() => {
    const { p, t } = dir.current;

    // mould pops in, later sinks away
    const mIn = outBack(seg(p, 0.27, 0.34));
    const mOut = smooth(seg(p, 0.6, 0.68));
    const m = mould.current;
    m.scale.setScalar(Math.max(0.0001, mIn * (1 - mOut)));
    m.visible = mIn > 0 && mOut < 1;
    m.rotation.y = Math.sin(t * 0.4) * 0.12;

    // pouring cup tilts, pours, returns
    const tilt = smooth(seg(p, 0.33, 0.39)) * (1 - smooth(seg(p, 0.5, 0.55)));
    const cupIn = smooth(seg(p, 0.3, 0.34)) * (1 - smooth(seg(p, 0.53, 0.57)));
    pivot.current.rotation.z = tilt * 1.75;
    cup.current.scale.setScalar(Math.max(0.0001, cupIn));
    pivot.current.visible = cupIn > 0.01;

    // resin level rises while pouring
    const level = smooth(seg(p, 0.38, 0.52));
    fill.current.scale.z = Math.max(0.002, level);
    const surface = MOULD_Y + BASE + FILL_DEPTH * level;
    const flow = seg(p, 0.375, 0.39) * (1 - seg(p, 0.5, 0.52));
    const s = stream.current;
    s.visible = flow > 0.01;
    s.scale.set(0.045 * flow, Math.max(0.01, s.position.y - surface), 0.045 * flow);

    // release & polish: lift out, stand upright, spin, then settle for the finale
    const lift = smooth(seg(p, 0.58, 0.67));
    const spin = smooth(seg(p, 0.64, 0.78));
    const fin = smooth(seg(p, 0.8, 0.92));
    const r = resin.current;
    r.visible = level > 0.003;
    const fx = narrow ? 0.62 : 1.35;
    const fy = narrow ? -1.05 : -0.2;
    r.position.x = lerp(0, fx, fin);
    r.position.y = lerp(MOULD_Y + BASE, 0.2, lift) + lerp(0, fy - 0.2, fin) + Math.sin(t * 1.2) * 0.05 * lift;
    r.position.z = lerp(0, -FILL_DEPTH / 2, lift);
    r.rotation.x = lerp(-Math.PI / 2, 0, lift);
    r.rotation.y = spin * Math.PI * 2 + Math.sin(t * 0.7) * 0.25 * lift;
    r.scale.setScalar(lerp(1, narrow ? 0.72 : 0.85, fin));

    ring.current.scale.setScalar(Math.max(0.0001, outBack(seg(p, 0.7, 0.78))));
    // a soft highlight sweeps across while polishing
    sweep.current.position.x = lerp(-4, 4, seg(p, 0.66, 0.79));
    sweep.current.intensity = 14 * Math.sin(Math.PI * seg(p, 0.66, 0.79));
  });

  return (
    <>
      <pointLight ref={sweep} position={[-4, 1.4, 2.4]} intensity={0} color="#fff4e8" distance={7} />

      {/* silicone mould */}
      <group ref={mould} position={[0, MOULD_Y, 0]} scale={0.0001}>
        <mesh geometry={geos.base} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#B7C4A8" roughness={0.6} />
        </mesh>
        <mesh geometry={geos.wall} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial color="#A9B99A" roughness={0.55} />
        </mesh>
      </group>

      {/* the resin heart (with pressed flowers and keyring as children) */}
      <group ref={resin} position={[0, MOULD_Y + BASE, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh ref={fill} geometry={geos.heart} scale={[1, 1, 0.002]}>
          <ResinMaterial lite={lite} />
        </mesh>
        <PressedFlower position={[-0.36, 0.3, FILL_DEPTH * 0.55]} color="#FFFFFF" scale={0.26} grow={() => seg(dir.current.p, 0.42, 0.47)} />
        <PressedFlower position={[0.34, 0.22, FILL_DEPTH * 0.5]} color="#B8676F" scale={0.23} grow={() => seg(dir.current.p, 0.44, 0.49)} />
        <PressedFlower position={[0.02, -0.28, FILL_DEPTH * 0.45]} color="#7E9A6A" scale={0.21} grow={() => seg(dir.current.p, 0.46, 0.51)} />
        <group ref={ring} position={[0, HEART_K * 0.95, FILL_DEPTH / 2]} scale={0.0001}>
          <mesh position={[0, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.09, 0.025, 12, 32]} />
            <meshStandardMaterial color="#C5A46D" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <torusGeometry args={[0.3, 0.035, 16, 48]} />
            <meshStandardMaterial color="#C5A46D" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* pouring cup and resin stream */}
      <group ref={pivot} position={[0.12, 0.95, 0]}>
        <mesh ref={cup} geometry={geos.cupGeo} position={[0.33, -0.72, 0]} scale={0.0001}>
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.45} roughness={0.1} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh ref={stream} geometry={geos.streamGeo} position={[0.1, 0.95, 0]} visible={false}>
        <ResinMaterial lite />
      </mesh>
    </>
  );
}

/* ── finale sparkle & camera ────────────────────────────────────────── */

function Finale({ dir, mobile }) {
  const ref = useRef();
  useFrame(() => {
    const f = seg(dir.current.p, 0.82, 0.95);
    if (ref.current) {
      ref.current.visible = f > 0;
      ref.current.scale.setScalar(Math.max(0.0001, f));
    }
  });
  return (
    <group ref={ref}>
      <Sparkles count={mobile ? 22 : 46} scale={[5, 3.6, 2]} size={mobile ? 4 : 5} speed={0.35} color="#C5A46D" />
    </group>
  );
}

function CameraRig({ dir, pointer, reduced }) {
  const { camera, size } = useThree();
  useFrame(() => {
    const aspect = size.width / size.height;
    // keep roughly 4.6 world units of width in view on narrow screens
    const z = Math.max(7.4, 2.3 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect));
    const px = pointer.current.x * 0.5;
    const py = pointer.current.y * 0.3;
    // look down into the mould while pouring
    const down = Math.sin(Math.PI * seg(dir.current.p, 0.28, 0.62));
    const k = reduced ? 1 : 0.06;
    camera.position.x += (px - camera.position.x) * k;
    camera.position.y += (1.1 + down * 1.4 - py - camera.position.y) * k;
    camera.position.z += (z - camera.position.z) * k;
    camera.lookAt(0, -0.15 - down * 0.35, 0);
  });
  return null;
}

function Scene({ progressRef, reduced, mobile, pointer }) {
  const dir = useDirector(progressRef, reduced);
  const { size } = useThree();
  const narrow = size.width / size.height < 0.95;
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 5]} intensity={1.7} color="#fff6ea" />
      <directionalLight position={[-5, 1, 3]} intensity={0.6} color="#EBCBC8" />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[10, 3, 1]} color="#fff4e6" />
        <Lightformer intensity={1.2} position={[-5, 0, 2]} scale={[3, 6, 1]} color="#EBCBC8" />
        <Lightformer intensity={1} position={[5, -1, 2]} scale={[3, 6, 1]} color="#A6B39B" />
      </Environment>
      <PipeFlower dir={dir} narrow={narrow} />
      <ResinStation dir={dir} lite={mobile} narrow={narrow} />
      <Finale dir={dir} mobile={mobile} />
      <CameraRig dir={dir} pointer={pointer} reduced={reduced} />
    </>
  );
}

export default function MakingScene({ progressRef, reduced = false, mobile = false, active = true, invalidateKey }) {
  const pointer = useRef({ x: 0, y: 0 });
  const wrap = useRef(null);

  useEffect(() => {
    if (mobile || reduced) return undefined;
    const el = wrap.current;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      pointer.current.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    return () => el.removeEventListener('pointermove', onMove);
  }, [mobile, reduced]);

  return (
    <div ref={wrap} className="making-canvas" aria-hidden="true">
      <Canvas
        key={reduced ? 'static' : 'live'}
        frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
        dpr={mobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [0, 1.2, 8], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' }}
      >
        <Scene progressRef={progressRef} reduced={reduced} mobile={mobile} pointer={pointer} />
        {reduced && <Invalidator k={invalidateKey} />}
      </Canvas>
    </div>
  );
}

/** With reduced motion the canvas renders on demand: re-render when the chosen step changes. */
function Invalidator({ k }) {
  const { invalidate } = useThree();
  useEffect(() => {
    // a few frames so the camera rig can settle
    let n = 0;
    const id = setInterval(() => {
      invalidate();
      if (++n > 40) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [k, invalidate]);
  return null;
}
