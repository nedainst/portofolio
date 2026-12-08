"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sparkles, Environment } from "@react-three/drei";
import * as THREE from "three";

interface HeroSceneCanvasProps {
  variant: string;
  accentColor: string;
  secondaryColor: string;
  particlesEnabled: boolean;
  intensity: "subtle" | "balanced" | "expressive";
}

function CentralSculpture({
  variant,
  accentColor,
  secondaryColor,
  intensity,
}: {
  variant: string;
  accentColor: string;
  secondaryColor: string;
  intensity: "subtle" | "balanced" | "expressive";
}) {
  const groupRef = useRef<THREE.Group>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const speedMult =
    intensity === "subtle" ? 0.5 : intensity === "expressive" ? 1.4 : 1;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetX = state.pointer.y * 0.35 * speedMult;
    const targetY = state.pointer.x * 0.45 * speedMult;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetX,
      0.06
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY + state.clock.elapsedTime * 0.18 * speedMult,
      0.06
    );
    if (wireRef.current) {
      wireRef.current.rotation.z += delta * 0.22 * speedMult;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2 * speedMult} rotationIntensity={0.4} floatIntensity={0.8}>
        {variant === "crystal" ? (
          <mesh castShadow>
            <icosahedronGeometry args={[1.45, 0]} />
            <MeshDistortMaterial
              color={accentColor}
              roughness={0.22}
              metalness={0.45}
              distort={0.2}
              speed={1.8}
            />
          </mesh>
        ) : variant === "mobius" ? (
          <mesh castShadow>
            <torusGeometry args={[1.15, 0.38, 24, 64]} />
            <MeshDistortMaterial
              color={accentColor}
              roughness={0.25}
              metalness={0.35}
              distort={0.28}
              speed={2}
            />
          </mesh>
        ) : (
          <mesh castShadow>
            <torusKnotGeometry args={[1.05, 0.34, 128, 24]} />
            <MeshDistortMaterial
              color={accentColor}
              roughness={0.28}
              metalness={0.3}
              distort={0.22}
              speed={1.6}
            />
          </mesh>
        )}

        {/* Sketch-like wireframe halo */}
        <mesh ref={wireRef} scale={1.32}>
          <octahedronGeometry args={[1.35, 1]} />
          <meshBasicMaterial
            color={secondaryColor}
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>
      </Float>

      {/* Orbiting tactile mini-objects */}
      <Float speed={2.6} floatIntensity={1.2} position={[-2.1, 1.1, -0.4]}>
        <mesh>
          <dodecahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color={secondaryColor} roughness={0.4} />
        </mesh>
      </Float>

      <Float speed={1.9} floatIntensity={1.0} position={[2.1, -1.0, 0.3]}>
        <mesh>
          <torusGeometry args={[0.34, 0.11, 12, 32]} />
          <meshStandardMaterial color={accentColor} roughness={0.35} />
        </mesh>
      </Float>
    </group>
  );
}

export default function HeroSceneCanvas({
  variant,
  accentColor,
  secondaryColor,
  particlesEnabled,
  intensity,
}: HeroSceneCanvasProps) {
  const particleCount = useMemo(() => {
    if (!particlesEnabled) return 0;
    return intensity === "subtle" ? 45 : intensity === "expressive" ? 130 : 80;
  }, [particlesEnabled, intensity]);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.2], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 6, 5]} intensity={1.3} />
      <pointLight position={[-4, -3, 2]} intensity={0.8} color={secondaryColor} />
      <CentralSculpture
        variant={variant}
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        intensity={intensity}
      />
      {particleCount > 0 && (
        <Sparkles
          count={particleCount}
          scale={7}
          size={2.4}
          speed={0.4}
          opacity={0.55}
          color={accentColor}
        />
      )}
      <Environment preset="studio" />
    </Canvas>
  );
}
