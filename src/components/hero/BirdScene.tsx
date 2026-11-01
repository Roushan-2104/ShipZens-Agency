"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { type RefObject, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { FLIGHTMARK_3D } from "@/components/brand/geometry";

/* ------------------------------------------------------------------ */
/* Palette (linear-space friendly hex for three.js)                    */
/* ------------------------------------------------------------------ */
const STEEL = "#8f96a0";
const ATMOSPHERE = "#a9c5e8";

/** World units per master unit (the master bird is about 66 long, 86 wide). */
const S = 0.028;

/** The settled glide: planform toward the camera like the Flightmark, tilted to show depth. */
const REST_ROT = new THREE.Euler(-1.12, -0.18, 0.24);
/** The takeoff: nearly edge-on, a blade of steel, before it banks open. */
const START_ROT = new THREE.Euler(-0.3, 0.42, 0.05);

/* ------------------------------------------------------------------ */
/* Geometry: the Flightmark, sculpted                                  */
/* ------------------------------------------------------------------ */
function shapesFrom(d: string) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return data.paths.flatMap((p) => SVGLoader.createShapes(p));
}

/**
 * Extrude a piece of the silhouette, then bend it into a sculpture:
 * the wings thin toward the tips and lift into a shallow gull curve.
 */
function sculpt(d: string, depth: number, bevel: number, mode: "wing" | "body") {
  const geo = new THREE.ExtrudeGeometry(shapesFrom(d), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.7,
    bevelSegments: mode === "body" ? 10 : 6,
    curveSegments: 48,
    steps: 1,
  });
  geo.translate(-50, -50, -depth / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const span = Math.min(1, Math.abs(v.y) / 44); // 0 at the body, 1 at a tip
    if (mode === "wing") {
      v.z *= 1 - 0.62 * span; // thinner toward the tips
      v.z += 9 * span * span; // gull lift toward the tips
      v.z += 1.6 * Math.sin(span * Math.PI) * (v.x > 0 ? 1 : 0.4); // a little camber
    } else {
      // Body: fuller in the middle, sharper at the head and tail.
      const along = THREE.MathUtils.clamp((v.x + 25) / 66, 0, 1);
      v.z *= 0.65 + 0.55 * Math.sin(along * Math.PI);
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  // Weld shared vertices so the surface shades as one smooth sculpture, not facets.
  geo.deleteAttribute("normal");
  geo.deleteAttribute("uv");
  const smooth = mergeVertices(geo, 1e-3);
  geo.dispose();
  smooth.computeVertexNormals();
  // Master plane (x forward, y span, z thickness) to world (x forward, z span, y up).
  smooth.rotateX(-Math.PI / 2);
  smooth.scale(S, S, S);
  return smooth;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
type Props = {
  /** Show the end state at once and hold still. */
  still: boolean;
  onReady?: () => void;
  /**
   * Receives, in canvas pixels, the tail notch and a point behind it on the body axis
   * (so the line can arrive between the tail prongs), and how much of the line to draw, 0 to 1.
   */
  onTrail?: (tail: { x: number; y: number }, behind: { x: number; y: number }, drawn: number) => void;
  /** The scroll exit, written by the hero: progress 0 to 1, and the handoff point and mark height in canvas pixels. */
  exit?: RefObject<HeroExit>;
};

export type HeroExit = { e: number; x: number; y: number; h: number };

/** The notch of the tail fork in the bird's own space: the flight line meets the body here. */
const TAIL_LOCAL = new THREE.Vector3(-13 * S, 0, 0);
/** Behind the tail on the body axis: the direction the line arrives from. */
const BEHIND_LOCAL = new THREE.Vector3(-46 * S, 0, 0);

function Environment() {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0;
    return () => {
      env.dispose();
      pmrem.dispose();
    };
  }, [get]);
  return null;
}

/**
 * Architectural space: tall slots of cold light far behind the bird. The room itself
 * (air and floor) is the page's own CSS behind a transparent canvas, so its colours
 * match the rest of the site exactly.
 */
function Space() {
  // Slots frame the bird from the right edge; none crosses the type or the sculpture.
  const slots = [
    { x: 8.1, w: 0.05, o: 0.2 },
    { x: 9.3, w: 0.025, o: 0.1 },
  ];
  return (
    <group>
      {slots.map((s) => (
        <mesh key={s.x} position={[s.x, 2.6, -9.9]}>
          <planeGeometry args={[s.w, 10]} />
          <meshBasicMaterial color={ATMOSPHERE} transparent opacity={s.o} toneMapped={false} fog={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** The flat Flightmark as drawn: planform to the camera, y running down like the SVG, banked nose-up. */
const FLAT_Q = new THREE.Quaternion()
  .setFromAxisAngle(new THREE.Vector3(0, 0, 1), THREE.MathUtils.degToRad(-FLIGHTMARK_3D.bank))
  .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2));
/** Master units per SVG unit: the banked mark is normalised to 100 tall from about 83.5. */
const MASTER_PER_SVG = 0.835;
/** The SVG's box centre sits this far below the 3D pivot, as a fraction of the mark's height. */
const PIVOT_DROP = 0.087;
const PORCELAIN = "#f4f2ec";

/** Scratch vectors for the frame loop. */
const tmp = { pan: new THREE.Vector3(), look: new THREE.Vector3(), ray: new THREE.Vector3(), target: new THREE.Vector3() };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Flight({ still, onReady, onTrail, exit }: Props) {
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const bird = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.PointLight>(null);
  const state = useRef({ intro: still ? 1 : 0, pointerX: 0, pointerY: 0, camX: 0, camY: 0 });
  /** The entrance's values, tweened by the timeline and read every frame. */
  const prog = useRef({ env: 0, spark: 0, reveal: 0, pull: 0, bank: 0, trail: 0 });
  const wing = useRef<THREE.Mesh>(null);

  /** Report where the tail is on screen; the hero draws the 2D flight line to it around its own type. */
  const drawTrail = useCallback(
    (b: THREE.Object3D, cam: THREE.Camera, drawn: number) => {
      if (!onTrail) return;
      const { size } = get();
      b.updateMatrixWorld();
      cam.updateMatrixWorld();
      const px = (local: THREE.Vector3) => {
        const v = local.clone().applyMatrix4(b.matrixWorld).project(cam);
        return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
      };
      onTrail(px(TAIL_LOCAL), px(BEHIND_LOCAL), drawn);
    },
    [get, onTrail],
  );

  const wingGeo = useMemo(() => sculpt(FLIGHTMARK_3D.wings, 1.6, 0.9, "wing"), []);
  const bodyGeo = useMemo(() => sculpt(FLIGHTMARK_3D.body, 4.2, 2.1, "body"), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: STEEL,
        metalness: 1,
        roughness: 0.34,
        clearcoat: 0.5,
        clearcoatRoughness: 0.3,
        emissive: PORCELAIN,
        emissiveIntensity: 0,
      }),
    [],
  );

  // Where the bird rests, and the camera's two framings: close on the wing, and the full composition.
  const narrow = width < 768;
  const frame = useMemo(() => {
    const rest = narrow ? new THREE.Vector3(0.05, 1.9, 0) : new THREE.Vector3(2.25, 0.3, 0);
    return {
      rest,
      near: new THREE.Vector3(rest.x + 0.4, rest.y + 0.55, 2.1),
      far: new THREE.Vector3(0, 0.25, narrow ? 13 : 7.6),
      lookNear: rest.clone().add(new THREE.Vector3(0.2, 0, 0)),
      lookFar: new THREE.Vector3(narrow ? 0 : 0.55, narrow ? 0.6 : 0, 0),
    };
  }, [narrow]);

  // Choreography: spark, reveal, takeoff, flight path, invitation. The timeline only moves numbers.
  useEffect(() => {
    const { invalidate } = get();
    const p = prog.current;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onUpdate: invalidate, onComplete: () => (state.current.intro = 1) });
    tl.to(p, { spark: 1, env: 0.12, duration: 0.8, ease: "power2.out" }, 0)
      .to(p, { reveal: 1, env: 0.35, duration: 1.4, ease: "power2.inOut" }, 0.8)
      .to(p, { pull: 1, duration: 1.9, ease: "power3.inOut" }, 1.6)
      .to(p, { bank: 1, env: 0.62, duration: 1.8 }, 2)
      .to(p, { spark: 0.45, duration: 1.2 }, 3)
      .to(p, { trail: 1, duration: 1.6, ease: "power2.inOut" }, 3.5);

    if (still) tl.progress(1);
    invalidate();
    onReady?.();
    return () => {
      tl.kill();
    };
  }, [get, still, onReady]);

  // Pointer: a small camera drift after the entrance, desktop only.
  useEffect(() => {
    if (still || narrow) return;
    const onMove = (e: PointerEvent) => {
      state.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still, narrow]);

  /**
   * Every frame: the entrance, then the ambient glide (a slow rise and roll, about 16s a cycle),
   * then the scroll exit on top, where the sculpture flies to the handoff point and flattens
   * into the Flightmark at exactly the size and place the SVG bird takes over.
   */
  useFrame(({ clock, camera, scene, size }) => {
    const b = bird.current;
    const light = sweep.current;
    const material = wing.current?.material as THREE.MeshPhysicalMaterial | undefined;
    if (!b || !light || !material) return;
    const cam = camera as THREE.PerspectiveCamera;
    const p = prog.current;
    const s = state.current;
    const { rest, near, far, lookNear, lookFar } = frame;
    const idle = !still && s.intro >= 1;
    const t = clock.getElapsedTime();

    if (idle) {
      s.camX += (s.pointerX * 0.22 - s.camX) * 0.035;
      s.camY += (-s.pointerY * 0.12 - s.camY) * 0.035;
    }

    const out = still ? undefined : exit?.current;
    const k = out ? ease(Math.min(1, out.e / 0.92)) : 0;
    // The camera follows the bird for a moment, then lets it go.
    const follow = Math.sin(Math.PI * k);
    tmp.pan.set(follow * 0.45, follow * 0.12, 0);

    cam.position.lerpVectors(near, far, p.pull).add(tmp.pan);
    cam.position.x += s.camX;
    cam.position.y += s.camY;
    cam.lookAt(tmp.look.lerpVectors(lookNear, lookFar, p.pull).add(tmp.pan));
    cam.updateMatrixWorld();

    // From an edge-on blade, banking open into the settled glide.
    b.position.set(rest.x - 0.6 * (1 - p.pull), rest.y + 0.2 * (1 - p.bank) + (idle ? Math.sin(t * 0.39) * 0.045 : 0), rest.z);
    b.rotation.set(
      THREE.MathUtils.lerp(START_ROT.x, REST_ROT.x, p.bank) + (idle ? Math.sin(t * 0.31) * 0.035 : 0),
      THREE.MathUtils.lerp(START_ROT.y, REST_ROT.y, p.bank),
      THREE.MathUtils.lerp(START_ROT.z, REST_ROT.z, p.bank),
    );
    b.scale.setScalar(1);

    if (out && k > 0) {
      // The handoff point in the world, on the bird's own plane.
      tmp.ray.set((out.x / size.width) * 2 - 1, 1 - (out.y / size.height) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
      tmp.target.copy(cam.position).addScaledVector(tmp.ray, (rest.z - cam.position.z) / tmp.ray.z);
      const worldPerPx = (2 * cam.position.distanceTo(tmp.target) * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / size.height;
      tmp.target.y += PIVOT_DROP * out.h * worldPerPx;
      const flatScale = ((out.h / 100) * MASTER_PER_SVG * worldPerPx) / S;
      b.position.lerp(tmp.target, k);
      b.quaternion.slerp(FLAT_Q, k);
      b.scale.setScalar(THREE.MathUtils.lerp(1, flatScale, k));
    }

    // The steel gives way to a flat porcelain silhouette as it becomes the mark.
    scene.environmentIntensity = p.env * (1 - k);
    light.intensity = 28 * p.spark * (1 - k);
    light.position.set(THREE.MathUtils.lerp(-1, 3.4, p.reveal) + rest.x - 1.6, 1.4, 1.6);
    material.metalness = 1 - 0.8 * k;
    material.emissiveIntensity = 0.9 * k * k;

    drawTrail(b, cam, p.trail);
  });

  return (
    <>
      <Environment />
      <Space />
      <ambientLight intensity={0.03} />
      <directionalLight position={[-3, 5, 4]} intensity={0.35} color="#f4f2ec" />
      <directionalLight position={[4, 1.5, -5]} intensity={1.2} color={ATMOSPHERE} />
      <pointLight ref={sweep} distance={9} decay={1.6} color="#fff6e8" />
      <group ref={bird}>
        <mesh ref={wing} geometry={wingGeo} material={material} />
        <mesh geometry={bodyGeo} material={material} />
      </group>
    </>
  );
}

export default function BirdScene({ still, onReady, active, onTrail, exit }: Props & { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : active ? "always" : "never"}
      // Transparent: the room behind the bird is the page's own CSS, so its colour never drifts from the tokens.
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      camera={{ fov: 30, near: 0.1, far: 80, position: [0, 0.25, 7.6] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
      }}
      aria-hidden
    >
      <Flight still={still} onReady={onReady} onTrail={onTrail} exit={exit} />
    </Canvas>
  );
}
