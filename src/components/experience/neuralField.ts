import * as THREE from "three";

export const NEURAL_ASPECT = 1672 / 941;
export const NEURAL_FOV = 50;
export const NEURAL_TANGENT = Math.tan(THREE.MathUtils.degToRad(NEURAL_FOV / 2));

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// These junctions trace the illuminated arcs in neural-hero.png. Each carries its
// own depth, so they align at the opening camera but separate as it moves in.
const anchors = [
  [.368, .493, 7.0], [.452, .374, 4.7], [.528, .221, 2.3],
  [.624, .168, -.6], [.718, .279, 3.2], [.835, .179, 5.7],
  [.905, .326, 2.8], [.755, .401, 5.0], [.612, .532, 2.1],
  [.786, .565, 5.7], [.842, .649, 7.9], [.633, .768, 3.1],
  [.489, .806, .2], [.309, .966, 5.8], [.940, .856, 6.6],
  [.648, .049, 1.1], [.815, .028, 3.4], [.986, .505, 4.4],
  [.365, .647, 2.5], [.755, .935, -1.8],
] as const;

const routes = [
  [13, 18, 0, 1, 2, 3, 15], [0, 1, 8, 7, 4, 16], [15, 3, 4, 7, 9, 10, 14],
  [1, 2, 3, 5, 6, 17], [18, 8, 9, 5, 16], [13, 12, 11, 9, 7],
  [12, 11, 10, 17], [2, 4, 6, 9], [4, 7, 8, 12], [6, 10, 11, 19],
  [16, 5, 9, 14], [0, 18, 12, 19], [8, 11, 19], [15, 5, 17],
] as const;

function registeredPoint(u: number, v: number, z: number) {
  const span = (10 - z) * NEURAL_TANGENT * 2;
  return new THREE.Vector3((u - .5) * span * NEURAL_ASPECT, (.5 - v) * span, z);
}

type Fiber = {
  curve: THREE.CatmullRomCurve3;
  deep: boolean;
  phase: number;
};

function makeGeometry(position: number[], flow: number[], tone: number[], deep: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aFlow", new THREE.Float32BufferAttribute(flow, 1));
  geometry.setAttribute("aTone", new THREE.Float32BufferAttribute(tone, 1));
  geometry.setAttribute("aDeep", new THREE.Float32BufferAttribute(deep, 1));
  return geometry;
}

export function makeNeuralField(compact: boolean) {
  const random = seededRandom(6049);
  const hubs = anchors.map(([u, v, z]) => registeredPoint(u, v, z));
  const foreground = routes.map((indices): Fiber => ({
    curve: new THREE.CatmullRomCurve3(indices.map(index => hubs[index]), false, "centripetal"),
    deep: false,
    phase: random(),
  }));

  // Through the far side, the bundles turn back around the viewing corridor.
  // Their positions are set in world space independently from the image.
  const depth: Fiber[] = Array.from({ length: compact ? 13 : 20 }, (_, index) => {
    const angle = index * 2.39996;
    const points = Array.from({ length: 7 }, (_, point) => {
      const t = point / 6;
      const turn = angle + t * (2.3 + Math.sin(index) * .8);
      const radius = 2.25 + Math.sin(t * 7 + index * .7) * .7 + t * 2.4;
      return new THREE.Vector3(
        1.18 + Math.cos(turn) * radius * 1.32 + t * .9,
        -.06 + Math.sin(turn) * radius * .74,
        4 - t * (23 + random() * 5),
      );
    });
    return { curve: new THREE.CatmullRomCurve3(points), deep: true, phase: random() };
  });
  const fibers = [...foreground, ...depth];
  const positions: number[] = [], flows: number[] = [], tones: number[] = [], depths: number[] = [];
  const nodePositions: number[] = [], nodeFlows: number[] = [], nodeTones: number[] = [], nodeDepths: number[] = [];
  const tubePositions: number[] = [], tubeFlows: number[] = [], tubeTones: number[] = [], tubeDepths: number[] = [];
  const tubeIndices: number[] = [];

  const pushNode = (p: THREE.Vector3, phase: number, tone: number, deep: boolean) => {
    nodePositions.push(p.x, p.y, p.z);
    nodeFlows.push(phase);
    nodeTones.push(tone);
    nodeDepths.push(Number(deep));
  };

  for (const fiber of fibers) {
    const steps = compact ? 30 : 47;
    const centers = fiber.curve.getPoints(steps);
    const frames = fiber.curve.computeFrenetFrames(steps, false);
    const weight = fiber.deep ? .84 : 1;
    const strandCount = compact ? 6 : 11;

    for (let strand = 0; strand < strandCount; strand++) {
      const angle = random() * Math.PI * 2;
      const width = .08 + random() * .24;
      const tone = strand === 0 ? 1 : .19 + random() * .58;
      const trace = (step: number) => {
        const t = step / steps;
        const curl = angle + t * 3.1 + Math.sin(t * 10 + strand) * .62;
        const spread = (fiber.deep ? 1 : .24) + Math.sin(t * Math.PI) * .87;
        return centers[step].clone()
          .addScaledVector(frames.normals[step], Math.cos(curl) * width * spread)
          .addScaledVector(frames.binormals[step], Math.sin(curl) * width * spread);
      };
      let last = trace(0);
      for (let step = 1; step <= steps; step++) {
        const next = trace(step);
        positions.push(last.x, last.y, last.z, next.x, next.y, next.z);
        flows.push(fiber.phase + (step - 1) / steps, fiber.phase + step / steps);
        tones.push(tone * weight, tone * weight);
        depths.push(Number(fiber.deep), Number(fiber.deep));
        if (strand < 2 && step % 7 === 0) pushNode(next, fiber.phase + step / steps, tone, fiber.deep);
        last = next;
      }
    }

    // A sparse set of round luminous axons provides silhouette and true volume.
    const sides = compact ? 4 : 5;
    const base = tubePositions.length / 3;
    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      const radius = (.006 + .009 * Math.sin(Math.PI * t)) * (fiber.deep ? 1.15 : .8);
      for (let side = 0; side < sides; side++) {
        const angle = side * Math.PI * 2 / sides;
        const p = centers[step].clone()
          .addScaledVector(frames.normals[step], Math.cos(angle) * radius)
          .addScaledVector(frames.binormals[step], Math.sin(angle) * radius);
        tubePositions.push(p.x, p.y, p.z);
        tubeFlows.push(fiber.phase + t);
        tubeTones.push(.68 + .27 * Math.cos(angle));
        tubeDepths.push(Number(fiber.deep));
        if (step < steps) {
          const a = base + step * sides + side;
          const b = base + step * sides + (side + 1) % sides;
          tubeIndices.push(a, a + sides, b, b, a + sides, b + sides);
        }
      }
    }
  }
  hubs.forEach((point, index) => pushNode(point, index * .223, 1, false));

  // Fine bridges connect neighboring photograph junctions and form a mesh of unequal cells.
  for (let a = 0; a < hubs.length; a++) {
    const near = hubs.map((point, b) => ({ b, distance: point.distanceTo(hubs[a]) }))
      .filter(({ b }) => b !== a).sort((left, right) => left.distance - right.distance);
    for (const { b } of near.slice(0, compact ? 2 : 4)) {
      if (a > b) continue;
      const start = hubs[a], end = hubs[b];
      const midpoint = start.clone().lerp(end, .5);
      midpoint.z -= .2 + random() * 1.45;
      midpoint.y += (random() - .5) * .65;
      const bridge = new THREE.QuadraticBezierCurve3(start, midpoint, end);
      const phase = random();
      for (let k = 0; k < 9; k++) {
        const p = bridge.getPoint(k / 9), q = bridge.getPoint((k + 1) / 9);
        positions.push(p.x, p.y, p.z, q.x, q.y, q.z);
        flows.push(phase + k / 9, phase + (k + 1) / 9);
        tones.push(.35, .35);
        depths.push(0, 0);
      }
      pushNode(midpoint, phase, .42, false);
    }
  }

  // Bridge the far bundles at irregular depths so the camera sees junctions
  // across the corridor rather than a collection of parallel rails.
  for (let index = 0; index < depth.length; index++) {
    for (let cell = 0; cell < (compact ? 3 : 5); cell++) {
      const t = .26 + cell * .13 + random() * .1;
      const neighbor = depth[(index + (cell % 2 ? 4 : 9)) % depth.length];
      const start = depth[index].curve.getPoint(t);
      const end = neighbor.curve.getPoint(Math.min(.97, t + (random() - .4) * .22));
      const bow = start.clone().lerp(end, .43);
      bow.z -= .45 + random() * 1.5;
      bow.y += (random() - .5) * 1.6;
      const curve = new THREE.QuadraticBezierCurve3(start, bow, end);
      const phase = random();
      for (let part = 0; part < 13; part++) {
        const p = curve.getPoint(part / 13), q = curve.getPoint((part + 1) / 13);
        positions.push(p.x, p.y, p.z, q.x, q.y, q.z);
        flows.push(phase + part / 13, phase + (part + 1) / 13);
        tones.push(.46, .46);
        depths.push(1, 1);
      }
      pushNode(start, phase, .88, true);
      pushNode(curve.getPoint(.42), phase + .42, .72, true);
      pushNode(end, phase + 1, .85, true);
    }
  }

  const lines = makeGeometry(positions, flows, tones, depths);
  const nodes = makeGeometry(nodePositions, nodeFlows, nodeTones, nodeDepths);
  const tubes = makeGeometry(tubePositions, tubeFlows, tubeTones, tubeDepths);
  tubes.setIndex(tubeIndices);
  return { lines, tubes, nodes };
}

export function neuralCue(progress: number) {
  const dive = THREE.MathUtils.smootherstep(progress, .255, .746);
  const landing = THREE.MathUtils.smoothstep(progress, .735, .985);
  return {
    dive,
    landing,
    image: 1 - THREE.MathUtils.smootherstep(progress, .30, .715),
    field: THREE.MathUtils.smoothstep(progress, .225, .465),
  };
}
