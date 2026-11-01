"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { birdGeometries, studioEnvironment } from "@/components/three/flightmark3d";
import { NODE_H, NODE_W, type System, VIEW_H, VIEW_W, layout } from "./systems-data";

/* Three.js can't read CSS variables: the brand tokens, restated as hex. */
const LIME = "#c7f36b";
const PORCELAIN = "#f4f2ec";
const ATMOSPHERE = "#a9c5e8";

/** SVG layout units to world units; rows are stretched a little in depth so the plane reads in perspective. */
const U = 0.01;
const DEPTH = 1.9;
const TILE_W = NODE_W * U;
const TILE_D = NODE_H * U * 1.15;
const TUBE_SEGS = 48;
const TUBE_RADIAL = 6;

export type LabelState = "idle" | "active" | "done";

/** Scratch values for the frame loop (one scene at a time). */
const tmp = { v: new THREE.Vector3(), target: new THREE.Vector3(), dir: new THREE.Vector3(), look: new THREE.Vector3() };
const porcelain = new THREE.Color(PORCELAIN);
const lime = new THREE.Color(LIME);

type Props = {
  sys: System;
  /** The run's progress, owned by the section: 0 at the first stop, -1 before it starts. */
  prog: RefObject<{ t: number }>;
  /** Called every frame with each node label's screen position (canvas pixels) and state. */
  onLabel: (id: string, x: number, y: number, state: LabelState) => void;
  active: boolean;
  still: boolean;
};

function tileGeometry() {
  const w = TILE_W;
  const d = TILE_D;
  const r = 0.07;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r);
  s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  s.lineTo(-w / 2, -d / 2 + r);
  s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); // lie flat, thickness up
  return g;
}

function Graph({ sys, prog, onLabel, still }: Omit<Props, "active">) {
  const get = useThree((s) => s.get);
  const bird = useRef<THREE.Group>(null);
  const tiles = useRef(new Map<string, THREE.Mesh>());
  const runTubes = useRef<(THREE.Mesh | null)[]>([]);
  const motion = useRef({ yaw: 0, camX: 0, pointerX: 0 });

  // Room reflections for the steel.
  useEffect(() => {
    const { gl, scene } = get();
    return studioEnvironment(gl, scene, 0.35);
  }, [get]);

  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => {
      motion.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still]);

  const world = useMemo(() => {
    const { pos } = layout(sys);
    const at = new Map<string, THREE.Vector3>();
    for (const n of sys.nodes) {
      const p = pos.get(n.id)!;
      at.set(n.id, new THREE.Vector3((p.x - VIEW_W / 2) * U, 0, (p.y - VIEW_H / 2) * U * DEPTH));
    }
    const curve = (a: string, b: string) => {
      const p = at.get(a)!;
      const q = at.get(b)!;
      const y = 0.06;
      if (Math.abs(p.x - q.x) < 1e-3) {
        const dir = Math.sign(q.z - p.z);
        const p0 = new THREE.Vector3(p.x, y, p.z + (dir * TILE_D) / 2);
        const p3 = new THREE.Vector3(q.x, y, q.z - (dir * TILE_D) / 2);
        return new THREE.CubicBezierCurve3(p0, p0.clone().lerp(p3, 0.33).setY(0.18), p0.clone().lerp(p3, 0.66).setY(0.18), p3);
      }
      const p0 = new THREE.Vector3(p.x + TILE_W / 2, y, p.z);
      const p3 = new THREE.Vector3(q.x - TILE_W / 2, y, q.z);
      const dx = (p3.x - p0.x) / 2;
      return new THREE.CubicBezierCurve3(p0, new THREE.Vector3(p0.x + dx, 0.2, p0.z), new THREE.Vector3(p3.x - dx, 0.2, p3.z), p3);
    };
    return {
      at,
      edges: sys.edges.map(([a, b]) => ({ key: `${a}-${b}`, geo: new THREE.TubeGeometry(curve(a, b), TUBE_SEGS, 0.011, TUBE_RADIAL, false) })),
      runCurves: sys.run.slice(0, -1).map((s, i) => curve(s.id, sys.run[i + 1].id)),
    };
  }, [sys]);

  const runGeos = useMemo(
    () =>
      world.runCurves.map((c) => {
        const g = new THREE.TubeGeometry(c, TUBE_SEGS, 0.018, TUBE_RADIAL, false);
        g.setDrawRange(0, 0);
        return g;
      }),
    [world],
  );
  const tileGeo = useMemo(() => tileGeometry(), []);
  const { wings, body } = useMemo(() => birdGeometries(), []);
  const mats = useMemo(
    () => ({
      edge: new THREE.MeshStandardMaterial({ color: "#4b525d", metalness: 0.4, roughness: 0.5 }),
      run: new THREE.MeshBasicMaterial({ color: LIME, toneMapped: false }),
      bird: new THREE.MeshPhysicalMaterial({ color: "#9ea5ae", metalness: 1, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    }),
    [],
  );
  const tileMats = useMemo(
    () =>
      new Map(
        sys.nodes.map((n) => [
          n.id,
          new THREE.MeshPhysicalMaterial({ color: "#2c3139", metalness: 0.35, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4, emissive: LIME, emissiveIntensity: 0 }),
        ]),
      ),
    [sys],
  );


  useFrame(({ camera, size, clock }, dt) => {
    const t = prog.current?.t ?? -1;
    const at = Math.floor(t + 0.02);
    const n = sys.run.length;
    const k = still ? 1 : 1 - Math.pow(0.0015, dt); // frame-rate independent easing
    const stateOf = new Map<string, LabelState>();
    sys.run.forEach((s, i) => stateOf.set(s.id, t < 0 || i > at ? "idle" : i === at ? "active" : "done"));

    // Tiles: the active one rises and lights; finished ones keep a faint warmth.
    for (const node of sys.nodes) {
      const mesh = tiles.current.get(node.id);
      const mat = mesh?.material as THREE.MeshPhysicalMaterial | undefined;
      if (!mesh || !mat) continue;
      const st = stateOf.get(node.id) ?? "idle";
      mesh.position.y += ((st === "active" ? 0.16 : 0) - mesh.position.y) * k;
      if (st === "active") mat.emissive.copy(lime);
      else mat.emissive.copy(porcelain);
      const glow = st === "active" ? 0.14 : st === "done" ? 0.03 : 0;
      mat.emissiveIntensity += (glow - mat.emissiveIntensity) * k;
    }

    // The lit route grows behind the bird.
    world.runCurves.forEach((_, i) => {
      const f = THREE.MathUtils.clamp(t - i, 0, 1);
      runTubes.current[i]?.geometry.setDrawRange(0, Math.floor(TUBE_SEGS * f) * TUBE_RADIAL * 6);
    });

    // The bird: hovering over the current stop, or flying the edge to the next, wings banking into turns.
    const b = bird.current;
    if (b) {
      const i = Math.max(0, Math.floor(t));
      const f = t - i;
      if (t >= 0 && f > 0.02 && i < n - 1) {
        const c = world.runCurves[i];
        c.getPoint(f, tmp.target);
        c.getTangent(f, tmp.dir);
        tmp.target.y += 0.32 + Math.sin(Math.PI * f) * 0.3;
      } else {
        const stop = world.at.get(sys.run[Math.min(n - 1, Math.max(0, Math.round(t)))].id)!;
        tmp.target.copy(stop);
        tmp.target.y = 0.62 + (still ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.03);
        tmp.dir.set(1, 0, 0);
      }
      b.position.lerp(tmp.target, still ? 1 : 1 - Math.pow(0.02, dt));
      const yaw = Math.atan2(-tmp.dir.z, tmp.dir.x);
      const m = motion.current;
      const dYaw = THREE.MathUtils.euclideanModulo(yaw - m.yaw + Math.PI, Math.PI * 2) - Math.PI;
      m.yaw += dYaw * (still ? 1 : 1 - Math.pow(0.01, dt));
      b.rotation.set(0, m.yaw, THREE.MathUtils.clamp(-dYaw * 1.6, -0.6, 0.6) - 0.08, "YXZ");
    }

    // Camera: a gentle follow of the bird along the line, and a touch of pointer parallax.
    const m = motion.current;
    const bx = b ? b.position.x : 0;
    m.camX += (bx * 0.07 + m.pointerX * 0.25 - m.camX) * (still ? 1 : 1 - Math.pow(0.2, dt));
    camera.position.set(m.camX, 8.2, 7.2);
    camera.lookAt(tmp.look.set(m.camX * 0.6, -0.4, 0.45));
    camera.updateMatrixWorld();

    // Labels sit on each tile's top face; the section draws them as crisp HTML.
    for (const node of sys.nodes) {
      const mesh = tiles.current.get(node.id);
      if (!mesh) continue;
      tmp.v.copy(mesh.position).setY(mesh.position.y + 0.11).project(camera);
      onLabel(node.id, ((tmp.v.x + 1) / 2) * size.width, ((1 - tmp.v.y) / 2) * size.height, stateOf.get(node.id) ?? "idle");
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-3, 6, 4]} intensity={1.1} color={PORCELAIN} />
      <directionalLight position={[3, 3, -5]} intensity={0.8} color={ATMOSPHERE} />
      {world.edges.map((e) => (
        <mesh key={e.key} geometry={e.geo} material={mats.edge} />
      ))}
      {runGeos.map((g, i) => (
        <mesh
          key={`run-${i}`}
          ref={(m) => {
            runTubes.current[i] = m;
          }}
          geometry={g}
          material={mats.run}
        />
      ))}
      {sys.nodes.map((n) => {
        const p = world.at.get(n.id)!;
        return (
          <mesh
            key={n.id}
            ref={(m) => {
              if (m) tiles.current.set(n.id, m);
              else tiles.current.delete(n.id);
            }}
            geometry={tileGeo}
            material={tileMats.get(n.id)}
            position={[p.x, 0, p.z]}
          />
        );
      })}
      {/* A faint floor grid: the plane the system sits on */}
      <gridHelper args={[16, 24, "#272b33", "#1e2229"]} position={[0, -0.06, 0]} />
      <group ref={bird} scale={0.22}>
        <mesh geometry={wings} material={mats.bird} />
        <mesh geometry={body} material={mats.bird} />
      </group>
    </>
  );
}

/** The systems graph in 3D: steel tiles on a plane, the route lit in lime, and the Flightmark flying it. */
export default function SystemsScene({ sys, prog, onLabel, active, still }: Props) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 8.2, 7.2] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
      aria-hidden
    >
      <Graph sys={sys} prog={prog} onLabel={onLabel} still={still} />
    </Canvas>
  );
}
