"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { harnessComponents } from "@/lib/content";
import { globeFocus, globeFocusValue } from "@/lib/globeFocus";
import { tokens } from "@/lib/tokens";

export type ProjectedLabel = {
  id: string;
  name: string;
  highlight?: boolean;
  /** Position as % of the canvas box (0–100). */
  x: number;
  y: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Pulls the camera back on narrow screens so the six orbit nodes
 * and their labels fit inside the panel. Without this the side
 * labels projected past the viewport on mobile (26px overflow).
 *
 * Also projects the node positions to 2D (percentages of the
 * canvas) and reports them up, so labels render as plain DOM
 * over the canvas. They used to be drei <Html> portals, but the
 * first-mounted Html in the scene reliably lost its children —
 * its portal div stayed empty no matter the mount order or a
 * post-mount gate (verified live: the empty label followed mount
 * order, Context first, then Verification after reversing).
 * Plain DOM labels are deterministic and have no portal at all.
 */
function CameraRig({
  onLabels,
}: {
  onLabels: (labels: ProjectedLabel[]) => void;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  useEffect(() => {
    // 10.0 (not 11.2): the widest label (Tool Governance, ~120px)
    // needs the side nodes inside ~78% of the canvas on a 390px
    // screen, otherwise its pill overhangs the panel edge. 10.0
    // keeps every label inside (verified by the label-rects check
    // in verify-redesign.cjs) while keeping the machine large
    // enough to read — 11.2 shrank it to a diagram in a big box.
    const z = size.width < 500 ? 10.0 : size.width < 768 ? 8.8 : 7.2;
    camera.position.set(0, 0.35, z);
    camera.lookAt(0, 0, 0);
    // Vector3.project() reads camera.matrixWorldInverse — it is
    // stale until updateMatrixWorld() runs. Without this the
    // labels were projected from the pre-effect camera (z=7.2,
    // then z=5 once the prop lost its position) while the scene
    // rendered from the corrected one, so labels and nodes
    // disagreed and the side pills clipped off-panel.
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const projected = harnessComponents.map((component) => {
      const v = new THREE.Vector3(...component.position).project(camera);
      return {
        id: component.id,
        name: component.name,
        highlight: component.highlight,
        x: ((v.x + 1) / 2) * 100,
        y: ((1 - v.y) / 2) * 100,
      };
    });
    onLabels(projected);
  }, [camera, size.width, size.height, onLabels]);
  return null;
}

/**
 * Focus driver: the single source of the smoothed focus value.
 * Every focus-driven material reads `globeFocus.smooth`; this is
 * the only place that writes it (besides the reduced-motion
 * shortcut). The lerp is frame-rate independent, so the ScrollTrigger
 * scrub and the GSAP intro tween both resolve into butter-smooth
 * motion without React re-renders.
 */
function FocusDriver({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((_, delta) => {
    if (reducedMotion) {
      globeFocus.smooth = 1;
      return;
    }
    const target = globeFocusValue(globeFocus);
    const k = 1 - Math.exp(-delta * 6);
    globeFocus.smooth += (target - globeFocus.smooth) * k;
  });
  return null;
}

/** Deterministic pseudo-random generator so the particle field is
 *  identical on every render (no hydration / flicker surprises). */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ParticleField({ count = 420 }: { count?: number }) {
  const positions = useMemo(() => {
    const rand = mulberry32(42);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Points on a spherical shell around the core.
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 1.45 + rand() * 1.5;
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color={tokens.aqua}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Translucent geometric shards drifting at the composition edges.
 * They give the machine layered depth without a particle soup.
 * One pink shard, echoing the two pink-highlighted nodes.
 * Focus behaviour: at low focus the shards are brighter and tumble
 * faster (loose fragments); as the scene focuses they dim and
 * settle into a slow drift.
 */
const SHARDS: {
  position: [number, number, number];
  scale: number;
  pink?: boolean;
  speed: number;
}[] = [
  { position: [-3.3, 1.5, -0.9], scale: 0.34, speed: 0.22 },
  { position: [3.2, -1.3, -0.7], scale: 0.28, speed: 0.18 },
  { position: [-2.7, -2.0, 0.5], scale: 0.22, pink: true, speed: 0.26 },
  { position: [2.9, 1.9, -1.3], scale: 0.3, speed: 0.15 },
  { position: [0.5, 2.7, -1.6], scale: 0.2, speed: 0.3 },
];

function Shards({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (reducedMotion || !group.current) return;
    const t = state.clock.elapsedTime;
    const f = globeFocus.smooth;
    const speedMul = lerp(2.2, 1, f);
    group.current.children.forEach((child, i) => {
      const shard = SHARDS[i];
      child.rotation.x = t * shard.speed * 0.6 * speedMul;
      child.rotation.y = t * shard.speed * speedMul;
      child.position.y = shard.position[1] + Math.sin(t * 0.5 + i * 1.7) * 0.12;
      const mat = (child as THREE.Mesh)
        .material as THREE.MeshStandardMaterial;
      mat.opacity = lerp(0.24, 0.13, f);
    });
  });
  return (
    <group ref={group}>
      {SHARDS.map((shard, i) => (
        <mesh
          key={`shard-${i}`}
          position={shard.position}
          scale={shard.scale}
        >
          {i % 2 === 0 ? (
            <tetrahedronGeometry args={[1, 0]} />
          ) : (
            <octahedronGeometry args={[1, 0]} />
          )}
          <meshStandardMaterial
            color={shard.pink ? tokens.pink : tokens.aqua}
            transparent
            opacity={0.13}
            roughness={0.15}
            metalness={0.1}
            flatShading
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Energy pulses travelling outward along each spoke — the motion
 * that says events move through the runtime. One pulse per spoke,
 * phases staggered, one full trip ~2.4 s. The Verification spoke
 * carries the pink pulse. Pulses live at the Canvas root (not
 * inside the rotating core group) so they stay on the fixed spokes
 * the labels are projected from.
 * Focus behaviour: no pulses while the scene is unfocused (nothing
 * is connected yet); they fade in as the spokes light up.
 */
function EnergyPulses({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const positions = useMemo(
    () => harnessComponents.map((c) => new THREE.Vector3(...c.position)),
    [],
  );
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const f = globeFocus.smooth;
    group.current.children.forEach((child, i) => {
      // Frozen mid-spoke when reduced motion is on — a still frame
      // that still reads as energy on the line.
      const phase = reducedMotion ? (i + 1) / 7 : ((t / 2.4 + i / 6) % 1);
      child.position.copy(positions[i]).multiplyScalar(phase);
      const s = 0.8 + Math.sin(phase * Math.PI) * 0.5;
      child.scale.setScalar(s);
      const mat = (child as THREE.Mesh)
        .material as THREE.MeshBasicMaterial;
      mat.opacity = 0.95 * f;
    });
  });
  return (
    <group ref={group}>
      {harnessComponents.map((component) => (
        <mesh key={`pulse-${component.id}`}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial
            color={component.highlight ? tokens.pink : tokens.aqua}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Designed (focused) and chaotic (unfocused) ring inclinations. */
const RING1_DESIGNED: [number, number, number] = [Math.PI / 2.6, 0.3, 0];
const RING1_CHAOTIC: [number, number, number] = [
  Math.PI / 2.6 + 0.9,
  0.3 - 0.8,
  0.7,
];
const RING2_DESIGNED: [number, number, number] = [Math.PI / 1.7, -0.5, 0.4];
const RING2_CHAOTIC: [number, number, number] = [
  Math.PI / 1.7 - 0.7,
  -0.5 + 0.9,
  -0.6,
];

function CoreGroup({
  reducedMotion,
  pointer,
}: {
  reducedMotion: boolean;
  pointer: React.RefObject<{ x: number; y: number }>;
}) {
  const group = useRef<THREE.Group>(null);
  const wire = useRef<THREE.Mesh>(null);
  const coreMesh = useRef<THREE.Mesh>(null);
  const haloMesh = useRef<THREE.Mesh>(null);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const particles = useRef<THREE.Group>(null);
  const coreLight = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    const f = globeFocus.smooth;
    const t = state.clock.elapsedTime;
    if (!reducedMotion) {
      group.current.rotation.y += delta * 0.12;
      if (wire.current) {
        // Chaotic lattice at low focus: fast, wobbling spin that
        // settles into the slow designed rotation as focus rises.
        const speed = lerp(0.35, 0.08, f);
        wire.current.rotation.y -= delta * speed;
        wire.current.rotation.x += delta * speed * 0.5;
        wire.current.rotation.z = Math.sin(t * 0.7) * (1 - f) * 0.25;
        const wireMat = wire.current.material as THREE.MeshBasicMaterial;
        wireMat.opacity = lerp(0.15, 0.35, f);
      }
      // Pointer tilt of the decorative rig only — the core, nodes
      // and spokes never move, so the DOM label projection stays
      // correct. Lerped, ±0.05 rad: alive, not seasick.
      const targetX = pointer.current.y * 0.05;
      const targetZ = -pointer.current.x * 0.05;
      group.current.rotation.x += (targetX - group.current.rotation.x) * 0.04;
      group.current.rotation.z += (targetZ - group.current.rotation.z) * 0.04;
    }
    // Focus state (also applied once under reduced motion, where
    // f is 1 and the frame loop is on demand).
    if (coreMesh.current) {
      const mat = coreMesh.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = lerp(0.12, 0.45, f);
      coreMesh.current.scale.setScalar(lerp(0.94, 1, f));
    }
    if (haloMesh.current) {
      const mat = haloMesh.current.material as THREE.MeshBasicMaterial;
      mat.opacity = lerp(0.02, 0.05, f);
    }
    if (ring1.current) {
      ring1.current.rotation.set(
        lerp(RING1_CHAOTIC[0], RING1_DESIGNED[0], f),
        lerp(RING1_CHAOTIC[1], RING1_DESIGNED[1], f),
        lerp(RING1_CHAOTIC[2], RING1_DESIGNED[2], f),
      );
      const mat = ring1.current.material as THREE.MeshBasicMaterial;
      mat.opacity = lerp(0.1, 0.5, f);
    }
    if (ring2.current) {
      ring2.current.rotation.set(
        lerp(RING2_CHAOTIC[0], RING2_DESIGNED[0], f),
        lerp(RING2_CHAOTIC[1], RING2_DESIGNED[1], f),
        lerp(RING2_CHAOTIC[2], RING2_DESIGNED[2], f),
      );
      const mat = ring2.current.material as THREE.MeshBasicMaterial;
      mat.opacity = lerp(0.06, 0.18, f);
    }
    if (particles.current) {
      // Unfocused: a wide, fast, bright scatter. Focused: the
      // shell tightens and calms into orbit around the core.
      particles.current.scale.setScalar(lerp(1.3, 1, f));
      if (!reducedMotion) {
        particles.current.rotation.y += delta * lerp(0.25, 0.05, f);
      }
      const points = particles.current.children[0] as THREE.Points | undefined;
      if (points) {
        const mat = points.material as THREE.PointsMaterial;
        mat.opacity = lerp(0.8, 0.55, f);
      }
    }
    if (coreLight.current) {
      coreLight.current.intensity = lerp(6, 28, f);
    }
  });

  return (
    <group ref={group}>
      {/* The light source IS the core — it brightens as the scene
          comes into focus. */}
      <pointLight
        ref={coreLight}
        position={[0, 0, 0]}
        intensity={28}
        distance={9}
        decay={2}
        color={tokens.aqua}
      />
      {/* Luminous agent core — emissive kept low (0.45) so the
          sphere keeps its shading and the lattice reads over it;
          at 0.7 it rendered as a flat mint disc in headless
          Chromium. At low focus the core is dim and small: the
          machine has not come into focus yet. */}
      <mesh ref={coreMesh}>
        <sphereGeometry args={[1.05, 48, 48]} />
        <meshStandardMaterial
          color="#0d2b52"
          emissive="#1a8f86"
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>
      {/* Soft halo around the core */}
      <mesh ref={haloMesh}>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshBasicMaterial
          color={tokens.aqua}
          transparent
          opacity={0.05}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
      {/* Wireframe lattice over the core */}
      <mesh ref={wire}>
        <icosahedronGeometry args={[1.3, 1]} />
        <meshBasicMaterial
          color={tokens.aqua}
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>
      {/* Tilted orbit ring — settles from a chaotic inclination */}
      <mesh ref={ring1} rotation={RING1_DESIGNED}>
        <torusGeometry args={[2.15, 0.012, 8, 120]} />
        <meshBasicMaterial
          color={tokens.aqua}
          transparent
          opacity={0.5}
        />
      </mesh>
      {/* Second ring, opposite inclination — the "machine" read */}
      <mesh ref={ring2} rotation={RING2_DESIGNED}>
        <torusGeometry args={[2.55, 0.008, 8, 120]} />
        <meshBasicMaterial
          color={tokens.aqua}
          transparent
          opacity={0.18}
        />
      </mesh>
      <Shards reducedMotion={reducedMotion} />
      <group ref={particles}>
        <ParticleField />
      </group>
    </group>
  );
}

/**
 * The lens beat: a thin aperture ring that starts wide and dim and
 * contracts onto the core as focus rises, brightest mid-transition.
 * It is the "putting on the glasses" moment made geometric — the
 * machine is literally brought into focus. Camera-facing (it lives
 * at the Canvas root, outside the tilting rig).
 */
function FocusRing() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current) return;
    const f = globeFocus.smooth;
    ref.current.scale.setScalar(lerp(2.6, 1.0, f));
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = Math.sin(f * Math.PI) * 0.5;
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[1.35, 0.012, 8, 120]} />
      <meshBasicMaterial
        color={tokens.aqua}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Spokes and ring links as plain THREE.Line objects (not drei Line)
 * so the focus pass can set each line's opacity per frame without
 * React state. Spokes light up one by one, in component order, as
 * focus rises — the connections are the last thing to arrive, which
 * is the point: the components exist first, the harness (their
 * connections) is what gets built. Ring links fade in together once
 * the spokes are mostly lit.
 */
function Spokes() {
  const nodePositions = useMemo(
    () => harnessComponents.map((c) => new THREE.Vector3(...c.position)),
    [],
  );
  const spokeLines = useMemo(
    () =>
      nodePositions.map((pos) => {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          pos,
        ]);
        const mat = new THREE.LineBasicMaterial({
          color: tokens.aqua,
          transparent: true,
          opacity: 0,
        });
        return new THREE.Line(geo, mat);
      }),
    [nodePositions],
  );
  const ringLines = useMemo(
    () =>
      nodePositions.map((pos, i) => {
        const next = nodePositions[(i + 1) % nodePositions.length];
        const geo = new THREE.BufferGeometry().setFromPoints([pos, next]);
        const mat = new THREE.LineBasicMaterial({
          color: tokens.aqua,
          transparent: true,
          opacity: 0,
        });
        return new THREE.Line(geo, mat);
      }),
    [nodePositions],
  );
  useEffect(
    () => () => {
      [...spokeLines, ...ringLines].forEach((line) => {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      });
    },
    [spokeLines, ringLines],
  );
  useFrame(() => {
    const f = globeFocus.smooth;
    spokeLines.forEach((line, i) => {
      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity = clamp01(f * 6 - i) * 0.45;
    });
    const ringOpacity = clamp01((f - 0.4) / 0.6) * 0.16;
    ringLines.forEach((line) => {
      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity = ringOpacity;
    });
  });
  return (
    <>
      {spokeLines.map((line, i) => (
        <primitive key={`spoke-${i}`} object={line} />
      ))}
      {ringLines.map((line, i) => (
        <primitive key={`ring-${i}`} object={line} />
      ))}
    </>
  );
}

/**
 * The six harness components. Their positions NEVER move — the DOM
 * labels are projected from these exact coordinates, so moving a
 * node would desync its label. The focus transformation reads
 * through the nodes' light instead: dim and small while unfocused,
 * full emissive glow with halos once the network resolves.
 */
function Nodes() {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const f = globeFocus.smooth;
    group.current.children.forEach((nodeGroup) => {
      const core = nodeGroup.children[0] as THREE.Mesh;
      const halo = nodeGroup.children[1] as THREE.Mesh;
      const coreMat = core.material as THREE.MeshStandardMaterial;
      coreMat.emissiveIntensity = lerp(0.5, 1.4, f);
      const haloMat = halo.material as THREE.MeshBasicMaterial;
      haloMat.opacity = lerp(0.05, 0.14, f);
      nodeGroup.scale.setScalar(lerp(0.85, 1, f));
    });
  });
  return (
    <group ref={group}>
      {harnessComponents.map((component) => (
        <group key={component.id} position={component.position}>
          <mesh>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial
              color={component.highlight ? tokens.pink : tokens.aqua}
              emissive={component.highlight ? tokens.pink : tokens.aqua}
              emissiveIntensity={1.4}
              roughness={0.3}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.26, 24, 24]} />
            <meshBasicMaterial
              color={component.highlight ? tokens.pink : tokens.aqua}
              transparent
              opacity={0.14}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function NodeLabel({
  name,
  highlight,
}: {
  name: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="pointer-events-none flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold whitespace-nowrap tracking-wide backdrop-blur-md sm:text-[11px]"
      style={{
        borderColor: highlight
          ? "rgba(255,129,209,0.55)"
          : "rgba(116,255,237,0.4)",
        background: "rgba(11,16,32,0.72)",
        color: highlight ? tokens.pink : tokens.mist,
        boxShadow: highlight
          ? "0 0 24px rgba(255,129,209,0.35)"
          : "0 0 24px rgba(116,255,237,0.18)",
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ background: highlight ? tokens.pink : tokens.aqua }}
      />
      {name}
    </div>
  );
}

/**
 * The hero centrepiece (redesign + focus transformation): "the
 * harness machine" — a luminous agent core inside a tilted orbital
 * rig, six harness components on the ring, energy pulses travelling
 * the spokes. Real Three.js geometry and materials throughout; no
 * stock imagery, no copied globe.
 *
 * Focus transformation: the scene starts as disconnected signals
 * (dim core, scattered bright particles, tumbling shards, tilted
 * rings, no spokes, no pulses, dim labels) and resolves into the
 * organised network as `globeFocus` rises — intro tween to 0.7 on
 * load (the glasses beat), scroll scrub for the last 0.3. The
 * core, nodes and spokes never move in world space, so the
 * plain-DOM labels stay projected correctly; only light, opacity,
 * scale and ring inclination change. Reduced motion renders the
 * organised final state immediately.
 */
export default function HarnessOrbit({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [visible, setVisible] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  // Normalised pointer (-1..1) shared with the rig via ref so
  // pointer movement never triggers a React render.
  const pointer = useRef({ x: 0, y: 0 });
  // Stable identity on purpose: R3F re-applies a fresh camera-prop
  // object on every Canvas re-render, resetting the position
  // CameraRig set (that is what silently put the camera back to
  // z=7.2, then z=5, on mobile). A memoised prop is applied once.
  const cameraProps = useMemo(
    () => ({ fov: 42, position: [0, 0.35, 7.2] as [number, number, number] }),
    [],
  );

  // Reduced motion: the organised state, set before first paint so
  // the demand-mode Canvas never shows a scattered frame.
  if (reducedMotion) globeFocus.smooth = 1;

  // Pause rendering while the hero is off-screen: the frame loop
  // costs nothing when nobody can see it.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Labels dim with the unfocused scene and sharpen as it resolves
  // (DOM overlay, so this runs outside the Canvas). One style write
  // per frame at most, and only when the value actually moved.
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const f = globeFocus.smooth;
      if (Math.abs(f - last) > 0.002 && overlayRef.current) {
        overlayRef.current.style.opacity = String(0.35 + 0.65 * f);
        last = f;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointer.current = {
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 };
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={cameraProps}
        frameloop={reducedMotion ? "demand" : visible ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden="true"
      >
        <CameraRig onLabels={setLabels} />
        <FocusDriver reducedMotion={reducedMotion} />
        <ambientLight intensity={0.45} />
        <pointLight
          position={[4, 3, 4]}
          intensity={12}
          color="#ffffff"
        />
        <pointLight
          position={[-4, -2, 2]}
          intensity={8}
          color={tokens.pink}
        />
        <CoreGroup reducedMotion={reducedMotion} pointer={pointer} />

        {/* Energy pulses along the fixed spokes */}
        <EnergyPulses reducedMotion={reducedMotion} />

        {/* Spokes + ring links, lit up in sequence by focus */}
        <Spokes />

        {/* The lens beat: aperture ring contracting onto the core */}
        <FocusRing />

        {/* The six harness components (fixed positions) */}
        <Nodes />
      </Canvas>
      {/* Plain-DOM labels over the canvas, positioned from the
          projection CameraRig reports. pointer-events-none so the
          (decorative) scene never intercepts clicks. */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ opacity: reducedMotion ? 1 : 0.35 }}
      >
        {labels.map((label) => (
          <div
            key={label.id}
            className="absolute"
            style={{
              left: `${label.x}%`,
              top: `${label.y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <NodeLabel name={label.name} highlight={label.highlight} />
          </div>
        ))}
      </div>
    </div>
  );
}
