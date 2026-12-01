"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function Sculpture({ moving, network }: { moving: boolean; network: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const time = useRef(0);
  const geometry = useMemo(
    () => new THREE.TorusKnotGeometry(1.68, 0.46, 192, 24, 2, 3),
    [],
  );
  const particles = useMemo(() => {
    const points: number[] = [];
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 17)
      points.push(
        positions.getX(i) * 1.007,
        positions.getY(i) * 1.007,
        positions.getZ(i) * 1.007,
      );
    return new Float32Array(points);
  }, [geometry]);

  useFrame((state, delta) => {
    if (!group.current || !core.current || !moving) return;
    time.current += Math.min(delta, 0.05);
    core.current.rotation.y = time.current * 0.075;
    core.current.rotation.z = 0.35 + Math.sin(time.current * 0.16) * 0.08;
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      state.pointer.y * 0.1,
      2,
      delta,
    );
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      state.pointer.x * 0.18,
      2,
      delta,
    );
    group.current.position.y = Math.sin(time.current * 0.45) * 0.08;
  });

  return (
    <group ref={group} rotation={[0.1, -0.3, 0]} scale={0.84}>
      <group ref={core} rotation={[0.6, 0.2, 0.35]}>
        <mesh geometry={geometry}>
          <meshPhysicalMaterial
            color={network ? "#0b2339" : "#244d6b"}
            metalness={0.6}
            roughness={0.29}
            clearcoat={0.7}
            clearcoatRoughness={0.22}
            transparent={network}
            opacity={network ? 0.15 : 1}
            depthWrite={!network}
          />
        </mesh>
        <mesh geometry={geometry} scale={1.003}>
          <meshBasicMaterial
            color="#75c9ff"
            wireframe
            transparent
            opacity={network ? 0.48 : 0.14}
            depthWrite={false}
          />
        </mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particles, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#c6f7ff"
            size={network ? 0.035 : 0.02}
            sizeAttenuation
            transparent
            opacity={0.9}
            depthWrite={false}
          />
        </points>
      </group>
      <group rotation={[1.12, 0.35, -0.5]}>
        <mesh>
          <torusGeometry args={[2.8, 0.006, 6, 180]} />
          <meshBasicMaterial color="#79b8dd" transparent opacity={0.42} />
        </mesh>
        <mesh position={[2.8, 0, 0]}>
          <sphereGeometry args={[0.038, 12, 12]} />
          <meshBasicMaterial color="#bdedff" />
        </mesh>
      </group>
      <group rotation={[-0.7, -0.7, 0.7]}>
        <mesh>
          <torusGeometry args={[2.62, 0.004, 6, 160]} />
          <meshBasicMaterial color="#4098eb" transparent opacity={0.35} />
        </mesh>
        <mesh position={[-2.62, 0, 0]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshBasicMaterial color="#7ae7ff" />
        </mesh>
      </group>
    </group>
  );
}

export default function NeuralScene({
  moving,
  network,
  onReady,
  onLost,
}: {
  moving: boolean;
  network: boolean;
  onReady: () => void;
  onLost: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.7], fov: 44 }}
      dpr={[1, 1.5]}
      frameloop={moving ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", onLost, {
          once: true,
        });
        onReady();
      }}
      fallback={null}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={5} color="#d2efff" />
      <directionalLight position={[-4, -2, 1]} intensity={4} color="#167dff" />
      <pointLight position={[1, -3, 3]} intensity={16} color="#55eaff" />
      <Sculpture moving={moving} network={network} />
    </Canvas>
  );
}
