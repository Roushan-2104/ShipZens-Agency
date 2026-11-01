/**
 * The Flightmark as a sculpture, shared by every 3D scene: the hero's large bird and the small
 * bird that flies through the systems graph are the same geometry.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { FLIGHTMARK_3D } from "@/components/brand/geometry";

/** World units per master unit (the master bird is about 66 long, 86 wide). */
export const S = 0.028;

function shapesFrom(d: string) {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return data.paths.flatMap((p) => p.toShapes());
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
    bevelSegments: mode === "body" ? 7 : 5,
    curveSegments: 28,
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

/** The wings and body of the sculpted Flightmark, flying +x with wings along z. */
export function birdGeometries() {
  return {
    wings: sculpt(FLIGHTMARK_3D.wings, 1.6, 0.9, "wing"),
    body: sculpt(FLIGHTMARK_3D.body, 4.2, 2.1, "body"),
  };
}

/** A soft studio room for reflections. Returns a disposer. */
export function studioEnvironment(gl: THREE.WebGLRenderer, scene: THREE.Scene, intensity: number) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = intensity;
  return () => {
    env.dispose();
    pmrem.dispose();
  };
}
