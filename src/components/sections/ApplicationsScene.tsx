"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];
type Finish = "glass" | "metal" | "signal" | "floor";
type Shape = "box" | "bevel" | "cylinder" | "sphere";
type Part = { shape: Shape; finish: Finish; matrix: THREE.Matrix4 };
type Props = { position: number; mobile: boolean; visible: boolean; onUnavailable: () => void };

const geometry = {
  box: new THREE.BoxGeometry(1, 1, 1),
  bevel: new RoundedBoxGeometry(1, 1, 1, 1, .07),
  cylinder: new THREE.CylinderGeometry(.5, .5, 1, 16),
  sphere: new THREE.SphereGeometry(.5, 12, 8),
};
const outlines = {
  box: new THREE.EdgesGeometry(geometry.box),
  cylinder: new THREE.EdgesGeometry(geometry.cylinder, 20),
  sphere: new THREE.EdgesGeometry(geometry.sphere, 24),
};
const edgeColors = { glass: "#72dcff", metal: "#5394cb", signal: "#2ee7ff", floor: "#087bb7" };
const finishes = {
  glass: { color: "#607eac", emissive: "#063b4f", emissiveIntensity: .4, metalness: .57, roughness: .13, transparent: true, opacity: .28, depthWrite: false, envMapIntensity: 1.35 },
  metal: { color: "#28435e", emissive: "#041d39", emissiveIntensity: .28, metalness: .83, roughness: .23, envMapIntensity: .94 },
  signal: { color: "#1180b8", emissive: "#00a6ec", emissiveIntensity: .84, metalness: .37, roughness: .27, envMapIntensity: .38 },
  floor: { color: "#081829", emissive: "#032039", emissiveIntensity: .26, metalness: .76, roughness: .32, envMapIntensity: .7 },
};

function build(index: number) {
  const parts: Part[] = [];
  function part(shape: Shape, at: Point, size: Point, finish: Finish, rotation = new THREE.Quaternion()) {
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...at), rotation, new THREE.Vector3(...size));
    parts.push({ shape, finish, matrix });
  }
  const box = (at: Point, size: Point, finish: Finish = "metal") => part(finish === "glass" ? "bevel" : "box", at, size, finish);
  const cylinder = (at: Point, width: number, height: number, finish: Finish = "metal") =>
    part("cylinder", at, [width, height, width], finish);

  function pipe(a: Point, b: Point, width: number, finish: Finish = "metal") {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = end.clone().sub(start);
    const center = start.lerp(end, .5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    part("cylinder", center.toArray(), [width, direction.length(), width], finish, rotation);
  }

  function machine(x: number, z: number, width: number, depth: number, height: number) {
    box([x, .19, z], [width, .36, depth]);
    box([x, height / 2 + .34, z], [width, height, depth], "glass");
    box([x, height + .34, z], [width, .09, depth], "glass");
    for (const side of [-1, 1]) {
      box([x, height + .36, z + side * depth * .48], [width, .09, .078]);
      box([x + side * width * .48, height + .36, z], [.075, .09, depth]);
    }
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        box([x + side * width * .49, height / 2 + .37, z + end * depth * .49], [.075, height, .075]);
      }
      box([x, .39, z + side * depth * .49], [width, .035, .033], "signal");
    }
    box([x, .68, z], [width * .54, .18, depth * .50], "signal");
    cylinder([x, height * .53 + .55, z], .26, height * .56);
    box([x + width * .26, height * .72 + .35, z + depth * .51], [.36, .085, .045], "signal");
  }

  function arm(x: number, z: number, reach: number) {
    cylinder([x, .21, z], 1.02, .42);
    cylinder([x, .48, z], .78, .13, "signal");
    const joints: Point[] = [[x, .71, z], [x + .39 * reach, 2.6, z - .14], [x + 1.92 * reach, 1.72, z + .45], [x + 2.04 * reach, .97, z + .45]];
    joints.forEach((joint, i) => {
      const radius = [.68, .59, .43, .21][i];
      part("sphere", joint, [radius, radius, radius], "metal");
      cylinder([joint[0], joint[1], joint[2]], radius * 1.1, .12, "glass");
      if (i === 0) return;
      pipe(joints[i - 1], joint, radius * .66);
      pipe([joints[i - 1][0], joints[i - 1][1], joints[i - 1][2] + .17], [joint[0], joint[1], joint[2] + .17], .044, "signal");
    });
  }

  function conveyor(x: number, z: number, length: number) {
    box([x, .52, z], [length, .25, 1.05]);
    for (let i = 0; i < Math.floor(length / .19); i++) {
      box([x - length / 2 + .095 + i * .19, .68, z], [.115, .075, .87]);
    }
    for (const side of [-1, 1]) {
      box([x, .73, z + side * .53], [length, .08, .06], "signal");
      for (let i = 0; i < Math.floor(length); i++) {
        box([x - length / 2 + .48 + i, .29, z + side * .41], [.10, .58, .12]);
      }
    }
  }

  box([0, -.22, 0], [16.5, .38, 6.25], "floor");
  for (const side of [-1, 1]) {
    box([0, -.39, side * 3.02], [16.25, .037, .026], "signal");
    box([side * 8.1, -.39, 0], [.026, .037, 6.05], "signal");
  }
  for (let i = -7; i <= 7; i++) {
    box([i, -.02, 0], [.016, .012, 5.9], "floor");
    if (i % 2 === 0) box([i, -.04, 3.14], [.40, .032, .025], "signal");
  }
  for (let z = -2; z <= 2; z++) box([0, -.015, z], [16, .012, .016], "floor");

  if (index === 0) {
    conveyor(0, 1.21, 15.7);
    conveyor(3.6, -1.5, 7.3);
    machine(-6.55, 1.05, 2, 2.1, 1.91);
    machine(-.48, -.75, 3.5, 2.75, 2.82);
    machine(3.89, 1.14, 2.36, 2.35, 1.75);
    machine(6.72, 1, 1.72, 2.17, 1.52);
    box([-5.11, .71, -1.64], [2.09, 1.4, 1.48]);
    for (const x of [-5.7, -4.97, 2.7, 3.52]) {
      const z = x < 0 ? -1.66 : -2.05;
      const height = x === 3.52 ? 2.46 : 1.78;
      cylinder([x, height * .52, z], .68, height, "glass");
      cylinder([x, height * .35, z], .48, height * .55, "metal");
      cylinder([x, height * .65, z], .625, .044, "signal");
      pipe([x, height, z], [x, height + .54, z], .09);
      pipe([x, height + .54, z], [x - .38, height + .54, z], .09);
    }
    arm(-3.89, -.12, 1);
    arm(6.05, -1.34, -1);
    for (const x of [-5.0, -3.3, -2.1, .9, 2.5, 5.05]) {
      box([x, .88, 1.2], [.52, .31, .59], "glass");
      box([x, .76, 1.2], [.40, .06, .49], "signal");
    }
  } else if (index === 1) {
    conveyor(0, 1.9, 15.2);
    for (const x of [-5.5, -2.6, .3, 3.2]) {
      for (const z of [-2.7, -.55]) {
        for (const dx of [-1.2, 1.2]) box([x + dx, 1.45, z], [.08, 2.9, .1]);
      }
      for (let shelf = 0; shelf < 3; shelf++) {
        const y = .23 + shelf * .92;
        box([x, y, -1.63], [2.5, .09, 2.15]);
        box([x, y, -.54], [2.5, .028, .025], "signal");
        for (const offset of [-.72, 0, .72]) box([x + offset, y + .32, -1.46], [.59, .58, 1.38], "glass");
      }
    }
    for (const x of [-3.9, .8, 4.55, 6.39]) {
      box([x, .18, .46], [1.65, .33, .96]);
      box([x - .48, .52, .46], [.54, .36, .86], "glass");
      box([x + .34, .44, .46], [.72, .22, .76], "signal");
    }
    machine(6.12, -1.63, 2.12, 1.8, 2.2);
  } else if (index === 2) {
    const values = [.73, 1.14, .90, 1.78, 1.51, 2.23, 2.03, 2.94, 2.71, 3.37];
    values.forEach((height, i) => {
      const x = -6.8 + i * .95;
      box([x, height / 2, -.65], [.61, height, 1.18], "glass");
      box([x, height + .04, -.65], [.61, .08, 1.18], "signal");
      box([x, height * .25, .76], [.57, height * .5, .47]);
      if (i > 0) pipe([x - .95, values[i - 1] + .55, -.65], [x, height + .55, -.65], .052, "signal");
      part("sphere", [x, height + .55, -.65], [.14, .14, .14], "signal");
    });
    for (const x of [4.8, 6.35]) {
      cylinder([x, .43, .03], 2.03, .68);
      cylinder([x, .87, .03], 1.92, .17, "signal");
      cylinder([x, 1.43, .03], 1.72, 1.06, "glass");
      for (let n = 0; n < 5; n++) cylinder([x, .92 + n * .18, .03], 1.45, .039, "signal");
    }
  } else if (index === 3) {
    for (const x of [-5.72, -2.48, .76, 4]) {
      for (const z of [-2.66, -.7]) {
        for (const dx of [-1.16, 1.16]) box([x + dx, 1.22, z], [.075, 2.44, .07]);
      }
      for (let shelf = 0; shelf < 3; shelf++) {
        const y = .30 + shelf * .75;
        box([x, y, -1.68], [2.36, .075, 2.02], "glass");
        box([x, y, -.65], [2.38, .044, .035], "signal");
        for (let slot = 0; slot < 5; slot++) {
          const h = .29 + ((slot + shelf) % 3) * .09;
          box([x - .83 + slot * .415, y + h / 2 + .05, -1.21], [.26, h, .63], slot === 2 ? "signal" : "glass");
        }
      }
      box([x, .4, 1.43], [1.92, .78, 1.53]);
      box([x, .87, 1.43], [1.84, .11, 1.47], "signal");
      box([x, 1.21, 1.43], [.89, .51, .69], "glass");
    }
  } else {
    for (const [i, x] of [-5.6, -2.8, 0, 2.8, 5.6].entries()) {
      const depth = i % 2 ? -.85 : .15;
      box([x, .35, depth + .18], [2.09, .70, 1.64]);
      box([x, .75, depth + .18], [2.17, .11, 1.7], "glass");
      box([x, 1.03, depth], [.18, .5, .21]);
      box([x, 1.51, depth], [1.53, .88, .10], "glass");
      for (let line = 0; line < 3; line++) {
        box([x - .18, 1.41 + line * .19, depth + .074], [line === 1 ? .73 : 1.12, .034, .025], "signal");
      }
      cylinder([x, .38, depth + 1.4], .68, .65);
      part("sphere", [x, 2.46 + (i % 2) * .25, depth], [.25, .25, .25], "signal");
      if (i > 0) pipe([x - 2.8, 2.46 + ((i - 1) % 2) * .25, i % 2 ? .15 : -.85], [x, 2.46 + (i % 2) * .25, depth], .041, "signal");
    }
  }
  return parts;
}

function Diorama({ index, opacity }: { index: number; opacity: number }) {
  const { batches, wires } = useMemo(() => {
    const buckets = new Map<string, Part[]>();
    const lines: Record<Finish, number[]> = { glass: [], metal: [], signal: [], floor: [] };
    const vector = new THREE.Vector3();
    for (const part of build(index)) {
      const key = `${part.shape}-${part.finish}`;
      const batch = buckets.get(key) ?? [];
      batch.push(part);
      buckets.set(key, batch);
      const corners = outlines[part.shape === "bevel" ? "box" : part.shape].attributes.position;
      for (let i = 0; i < corners.count; i++) {
        vector.fromBufferAttribute(corners, i).applyMatrix4(part.matrix);
        lines[part.finish].push(vector.x, vector.y, vector.z);
      }
    }
    return {
      batches: Array.from(buckets.entries()),
      wires: (Object.keys(lines) as Finish[]).map(finish => [finish, new Float32Array(lines[finish])] as const),
    };
  }, [index]);

  return (
    <group>
      {batches.map(([key, parts]) => <Instances key={key} parts={parts} opacity={opacity} />)}
      {wires.map(([finish, positions]) => (
        <lineSegments key={finish}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={edgeColors[finish]} transparent opacity={opacity * (finish === "glass" ? .86 : finish === "signal" ? .9 : .49)} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>
      ))}
    </group>
  );
}

function Instances({ parts, opacity }: { parts: Part[]; opacity: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { shape, finish } = parts[0];
  useLayoutEffect(() => {
    const mesh = ref.current!;
    parts.forEach((part, i) => mesh.setMatrixAt(i, part.matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);
  const glass = finish === "glass";
  const fading = opacity < .99;
  return (
    <instancedMesh ref={ref} args={[geometry[shape], undefined, parts.length]}>
      {finish === "signal" ? (
        <meshBasicMaterial color="#36dffe" toneMapped={false} transparent={fading} depthWrite={!fading} opacity={opacity} />
      ) : (
        <meshStandardMaterial {...finishes[finish]}
          transparent={glass || fading}
          depthWrite={!glass && !fading}
          opacity={opacity * (glass ? finishes.glass.opacity : 1)}
        />
      )}
    </instancedMesh>
  );
}

function Reflections() {
  const get = useThree(state => state.get);
  useEffect(() => {
    const { gl, scene, invalidate } = get();
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(gl);
    const map = generator.fromScene(room, .035, .1, 100, { size: 128 });
    room.dispose();
    generator.dispose();
    scene.environment = map.texture;
    invalidate();
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [get]);
  return null;
}

function SignalGlow({ index, opacity }: { index: number; opacity: number }) {
  const { invalidate } = useThree();
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(168,252,255,1)");
    gradient.addColorStop(.13, "rgba(28,202,255,.68)");
    gradient.addColorStop(.33, "rgba(10,133,245,.30)");
    gradient.addColorStop(1, "rgba(0,61,240,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => {
    invalidate();
    return () => texture.dispose();
  }, [texture, invalidate]);
  const points: Point[] = [[-8.02, -.34, 2.98], [7.96, -.31, 2.98], [0, -.32, 3.11]];
  if (index === 0) {
    points.push([-3.89, .48, -.12], [-1.85, .81, .33], [3.52, 1.60, -2.05], [4.2, .75, 1.70], [-5.4, .5, 2.04], [6.68, .41, 2.00]);
  }
  return points.map((point, index) => (
    <sprite key={index} position={point} scale={index < 3 ? [2.65, 1.22, 1] : [1.53, 1.08, 1]}>
      <spriteMaterial map={texture} transparent opacity={opacity * .8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  ));
}

function World({ position, mobile, visible }: Pick<Props, "position" | "mobile" | "visible">) {
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => { if (visible) invalidate(); }, [position, mobile, visible, invalidate]);
  useFrame(({ camera, size }) => {
    camera.position.set(-8.6 + Math.sin(position * 1.3) * 1.8, 10.2, 16.7);
    camera.lookAt(0, .65, 0);
    if (camera instanceof THREE.OrthographicCamera) {
      const aspect = size.width / size.height;
      const halfWidth = Math.max(mobile ? 9.4 : 8.95, aspect * 3.8);
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfWidth / aspect;
      camera.bottom = -halfWidth / aspect;
      camera.updateProjectionMatrix();
    }
  });
  const scenarios = [Math.floor(position), Math.ceil(position)].filter((index, i, entries) => i === 0 || index !== entries[0]);
  return (
    <>
      <Reflections />
      <ambientLight color="#3d9ee3" intensity={1.05} />
      <directionalLight position={[-2, 7, 5]} color="#b2e2ff" intensity={2.4} />
      <directionalLight position={[4, 3, -4]} color="#04dafe" intensity={2.8} />
      {scenarios.map(index => {
        const delta = index - position;
        const opacity = 1 - THREE.MathUtils.smoothstep(Math.abs(delta), .21, .76);
        if (opacity < .025) return null;
        return (
          <group key={index} position={[delta * 5.4, -Math.abs(delta) * .37, -Math.abs(delta) * 2.4]}
            rotation={[0, delta * .15, 0]} scale={1 - Math.abs(delta) * .12}>
            <Diorama index={index} opacity={opacity} />
            <SignalGlow index={index} opacity={opacity} />
          </group>
        );
      })}
    </>
  );
}

class CanvasBoundary extends Component<{ children: ReactNode; unavailable: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.unavailable(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function ContextMonitor({ unavailable }: { unavailable: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", unavailable);
    return () => canvas.removeEventListener("webglcontextlost", unavailable);
  }, [gl, unavailable]);
  return null;
}

export default function ApplicationsScene({ position, mobile, visible, onUnavailable }: Props) {
  return (
    <CanvasBoundary unavailable={onUnavailable}>
      <Canvas orthographic camera={{ near: .1, far: 80 }} dpr={[1, 1.25]} frameloop={visible ? "demand" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
        <ContextMonitor unavailable={onUnavailable} />
        <World position={position} mobile={mobile} visible={visible} />
      </Canvas>
    </CanvasBoundary>
  );
}
