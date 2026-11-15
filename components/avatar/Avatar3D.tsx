"use client";

import React, { useEffect, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";

interface AvatarModelProps {
  isSpeaking: boolean;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClick?: () => void;
}

function Model({ isSpeaking, onPointerEnter, onPointerLeave, onClick }: AvatarModelProps) {
  const group = useRef<THREE.Group>(null);

  // Load avatar mesh & animations using local draco decoder
  const avatarGltf = useGLTF("/models/avatar.glb", "/draco/");
  const animGltf = useGLTF("/models/animations.glb", "/draco/");

  // Clone scene so multiple instances don't collide
  const scene = useMemo(() => avatarGltf.scene.clone(), [avatarGltf.scene]);
  
  // Bind animations to the avatar model
  const { actions, names } = useAnimations(animGltf.animations, group);

  // References for bone tracking
  const headBoneRef = useRef<THREE.Object3D | null>(null);
  const neckBoneRef = useRef<THREE.Object3D | null>(null);

  // Discover head & neck bones
  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Bone) {
        if (child.name.includes("Head") && !child.name.includes("Top")) {
          headBoneRef.current = child;
        } else if (child.name.includes("Neck")) {
          neckBoneRef.current = child;
        }
      }
    });
  }, [scene]);

  // Handle animation states: Idle vs Talking
  useEffect(() => {
    const idleAction = actions["Idle"];
    const talkAction = actions["Talking"] || actions["Talking2"];

    if (!idleAction) return;

    if (isSpeaking && talkAction) {
      talkAction.reset().fadeIn(0.25).play();
      idleAction.fadeOut(0.25);
    } else {
      idleAction.reset().fadeIn(0.3).play();
      if (talkAction) talkAction.fadeOut(0.3);
    }

    return () => {
      // Cleanup
    };
  }, [isSpeaking, actions]);

  // Frame loop for cursor tracking & breathing
  useFrame((state) => {
    // Subtle breathing floating motion
    if (group.current) {
      group.current.position.y = -1.45 + Math.sin(state.clock.elapsedTime * 2) * 0.015;
    }

    // Cursor tracking: smoothly orient head and neck toward mouse cursor
    const mouseX = state.pointer.x; // Range [-1, 1]
    const mouseY = state.pointer.y; // Range [-1, 1]

    // Head rotation limits (clamped to realistic human angles)
    const targetHeadYaw = THREE.MathUtils.clamp(mouseX * 0.45, -0.65, 0.65);
    const targetHeadPitch = THREE.MathUtils.clamp(-mouseY * 0.35, -0.4, 0.4);

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.y,
        targetHeadYaw,
        0.08
      );
      headBoneRef.current.rotation.x = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.x,
        targetHeadPitch,
        0.08
      );
    }

    if (neckBoneRef.current) {
      neckBoneRef.current.rotation.y = THREE.MathUtils.lerp(
        neckBoneRef.current.rotation.y,
        targetHeadYaw * 0.35,
        0.06
      );
    }
  });

  return (
    <group
      ref={group}
      dispose={null}
      position={[0, -1.45, 0]}
      scale={1.2}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
    >
      <primitive object={scene} />
    </group>
  );
}

export interface Avatar3DProps {
  isSpeaking: boolean;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClick?: () => void;
}

export function Avatar3D({
  isSpeaking,
  onPointerEnter,
  onPointerLeave,
  onClick,
}: Avatar3DProps) {
  return (
    <div className="w-full h-full relative cursor-pointer select-none">
      <Canvas
        camera={{ position: [0, 0.15, 1.35], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        className="w-full h-full"
      >
        {/* Soft Ambient Light */}
        <ambientLight intensity={1.1} />

        {/* Key Lighting */}
        <directionalLight position={[2, 3, 2]} intensity={1.4} color="#f8fafc" />

        {/* Cyan Neon Rim Light for AI Aesthetic */}
        <pointLight position={[-2, 1, -1]} intensity={2.2} color="#38bdf8" />

        {/* Subtle Purple Accent Backlight */}
        <pointLight position={[2, -1, -1]} intensity={1.5} color="#818cf8" />

        <Model
          isSpeaking={isSpeaking}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          onClick={onClick}
        />
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/avatar.glb", "/draco/");
useGLTF.preload("/models/animations.glb", "/draco/");

