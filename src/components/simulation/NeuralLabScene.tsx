"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { nodeLayers, nodes } from "./lab-nodes";

export type LabView = { yaw: number; pitch: number; zoom: number };
type Props = {
  view: LabView;
  selected: string;
  active: number;
  running: boolean;
  reduced: boolean;
  visible: boolean;
  onSelect: (id: string) => void;
  onReady: (canvas: HTMLCanvasElement) => void;
};

function Network({ view, selected, active, running, reduced, onSelect }: Props) {
  const { camera, size, invalidate } = useThree();
  const elapsed = useRef(0);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const edges = useMemo(() => nodeLayers.slice(0, -1).flatMap((layer, index) =>
    layer.flatMap((from, row) => nodeLayers[index + 1].flatMap((to, next) => {
      if ((row + next) % 4 === 0) return [];
      const a = new THREE.Vector3(...from.position);
      const b = new THREE.Vector3(...to.position);
      const bow = Math.sin(row * 2.1 + next) * 1.12;
      const curve = new THREE.CubicBezierCurve3(a,
        a.clone().add(new THREE.Vector3(1.6, bow, .8 - next * .19)),
        b.clone().add(new THREE.Vector3(-1.6, -bow, row * .16 - .6)), b);
      const points = curve.getPoints(23);
      const positions = new Float32Array(points.slice(1).flatMap((point, i) => [...points[i], ...point]));
      return [{ curve, positions, layer: index, from: from.id, to: to.id }];
    })),
  ), []);
  const stream = useMemo(() => edges.filter((_, index) => index % 6 === 0), [edges]);
  const connections = useMemo(() => {
    const groups: number[][] = [[], [], [], []];
    edges.forEach(edge => {
      const group = edge.from === selected || edge.to === selected ? 3 : edge.layer;
      groups[group].push(...edge.positions);
    });
    return groups.map(group => new Float32Array(group));
  }, [edges, selected]);

  function aim(smoothing: number) {
    // Keep all four layers in frame as the viewport changes aspect ratio.
    const distance = Math.max(11.6, 16.7 * size.height / size.width) / view.zoom;
    const horizontal = Math.cos(view.pitch) * distance;
    camera.position.set(
      THREE.MathUtils.lerp(camera.position.x, Math.sin(view.yaw) * horizontal, smoothing),
      THREE.MathUtils.lerp(camera.position.y, Math.sin(view.pitch) * distance, smoothing),
      THREE.MathUtils.lerp(camera.position.z, Math.cos(view.yaw) * horizontal, smoothing),
    );
    camera.lookAt(0, 0, 0);
  }

  const aimCamera = useRef(aim);
  useLayoutEffect(() => {
    aimCamera.current = aim;
    if (reduced) {
      aimCamera.current(1);
      invalidate();
    }
  });
  useFrame((_, delta) => {
    aimCamera.current(reduced ? 1 : 1 - Math.exp(-10 * delta));
    if (reduced) return;
    elapsed.current += Math.min(.05, delta);
    stream.forEach((edge, index) => {
      const pulse = pulses.current[index];
      if (!pulse) return;
      const traveling = running && edge.layer === Math.min(active, 2);
      const phase = (elapsed.current * (traveling ? .64 : .22) + index * .381) % 1;
      edge.curve.getPoint(phase, pulse.position);
      pulse.scale.setScalar((traveling ? 1.55 : .9) * (.48 + .52 * Math.sin(phase * Math.PI)));
    });
  });

  return (
    <>
      <ambientLight intensity={1} />
      <pointLight position={[-1, 5, 5]} color="#8ef6ff" intensity={85} />
      <gridHelper args={[36, 36, "#14506a", "#092b3c"]} position={[0, -3.05, 0]} />
      {connections.map((positions, index) => (
        <lineSegments key={index}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={index === 3 ? "#54deff" : "#087cff"}
            transparent
            opacity={index === 3 ? .52 : index === active && running ? .32 : .17}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      ))}
      {!reduced && stream.map((edge, index) => (
        <mesh key={`${edge.from}:${edge.to}`} ref={(mesh) => { pulses.current[index] = mesh; }}>
          <sphereGeometry args={[.061, 8, 6]} />
          <meshBasicMaterial color="#75efff" toneMapped={false} />
        </mesh>
      ))}
      {nodes.map(node => {
        const picked = selected === node.id;
        const highlighted = picked || node.layer === active;
        return (
          <group key={node.id} position={node.position}>
            <mesh onClick={(event) => { event.stopPropagation(); onSelect(node.id); }}>
              <sphereGeometry args={[picked ? .24 : .197, 24, 16]} />
              <meshStandardMaterial
                color={highlighted ? "#37d7ff" : "#147edb"}
                emissive={highlighted ? "#00aeea" : "#0053b1"}
                emissiveIntensity={highlighted ? 1.28 : .9}
                roughness={.24}
              />
            </mesh>
            <mesh scale={picked ? 1.34 : 1.18}>
              <sphereGeometry args={[.2, 16, 12]} />
              <meshBasicMaterial color="#19bbff" transparent opacity={picked ? .25 : .12} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            {picked && (
              <mesh>
                <torusGeometry args={[.335, .018, 8, 36]} />
                <meshBasicMaterial color="#86f7ff" toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
}

export default function NeuralLabScene(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ fov: 45, position: [0, .7, 12], near: .1, far: 75 }}
      frameloop={props.visible && !props.reduced ? "always" : "demand"}
      gl={({ canvas }) => {
        const context = canvas instanceof HTMLCanvasElement ? canvas.getContext("webgl2", { alpha: true, antialias: true }) : null;
        if (!context) throw new Error("WebGL2 indisponível");
        return new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      }}
      onCreated={({ gl }) => props.onReady(gl.domElement)}
    >
      <Network {...props} />
    </Canvas>
  );
}
