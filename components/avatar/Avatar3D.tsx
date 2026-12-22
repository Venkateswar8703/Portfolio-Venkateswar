"use client";

import React, { useEffect, useRef, useMemo, Suspense } from "react";
import { Bot } from "lucide-react";
import { useInView } from "framer-motion";
import WebGL from "three/examples/jsm/capabilities/WebGL.js";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations, Html } from "@react-three/drei";
import * as THREE from "three";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";

function AvatarModel({ isSpeaking }: { isSpeaking: boolean }) {
  const group = useRef<THREE.Group>(null);
  const [avatarGltf, animGltf] = useGLTF(
    ["/models/avatar.glb", "/models/animations.glb"],
    "/draco/"
  );

  const { clonedScene, clips, head, neck } = useMemo(() => {
    const clonedScene = SkeletonUtils.clone(avatarGltf.scene);
    const head = clonedScene.getObjectByName("mixamorig2Head");
    const neck = clonedScene.getObjectByName("mixamorig2Neck");

    // The animation rig includes extra end bones. Keep only matching tracks,
    // and let cursor tracking own the head and neck rotations.
    const clips = animGltf.animations.map((clip) => {
      const tracks = clip.tracks.filter((track) => {
        const { nodeName, propertyName } = THREE.PropertyBinding.parseTrackName(track.name);
        const node = clonedScene.getObjectByName(nodeName);
        return node && !(propertyName === "quaternion" && (node === head || node === neck));
      });
      return new THREE.AnimationClip(clip.name, clip.duration, tracks);
    });
    return { clonedScene, clips, head, neck };
  }, [avatarGltf.scene, animGltf.animations]);

  const { actions } = useAnimations(clips, group);
  const restPitch = useMemo(() => head?.rotation.x ?? 0, [head]);

  useEffect(() => {
    const idle = actions.Idle;
    const talk = actions.Talking || actions.Talking2;
    if (!idle) return;
    if (isSpeaking && talk) {
      talk.reset().fadeIn(0.2).play();
      idle.fadeOut(0.2);
    } else {
      idle.reset().fadeIn(0.3).play();
      talk?.fadeOut(0.3);
    }
    // useAnimations stops the mixer on unmount. Stopping here breaks crossfades.
  }, [isSpeaking, actions]);

  useFrame(({ clock, pointer }, delta) => {
    if (group.current) {
      group.current.position.y = -1.28 + Math.sin(clock.elapsedTime * 2.2) * 0.008;
    }
    const yaw = THREE.MathUtils.clamp(pointer.x * 0.6, -0.75, 0.75);
    const pitch = THREE.MathUtils.clamp(-pointer.y * 0.45, -0.4, 0.4);
    if (head) {
      head.rotation.y = THREE.MathUtils.damp(head.rotation.y, yaw, 5, delta);
      head.rotation.x = THREE.MathUtils.damp(head.rotation.x, restPitch + pitch, 5, delta);
    }
    if (neck) {
      neck.rotation.y = THREE.MathUtils.damp(neck.rotation.y, yaw * 0.35, 4, delta);
    }
  });

  return (
    <group ref={group} position={[0, -1.28, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

function Loader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-900/90 border border-sky-500/30 text-xs font-mono text-sky-400 backdrop-blur-md">
        <span className="w-5 h-5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        <span>Loading 3D Face & Rig...</span>
      </div>
    </Html>
  );
}

// This module is loaded only in the browser. Avoid loading the models if
// WebGL is unavailable, and isolate renderer or asset failures to the avatar.
const supportsWebGL = WebGL.isWebGL2Available();

class AvatarBoundary extends React.Component<React.PropsWithChildren> {
  state = { failed: !supportsWebGL };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full items-center justify-center text-sky-400">
          <Bot aria-hidden="true" className="h-1/2 w-1/2 max-w-40" strokeWidth={1.25} />
        </div>
      );
    }
    return this.props.children;
  }
}

export function Avatar3D({ isSpeaking }: { isSpeaking: boolean }) {
  const viewport = useRef<HTMLDivElement>(null);
  const visible = useInView(viewport);

  return (
    <div ref={viewport} className="w-full h-full relative cursor-pointer select-none">
      <AvatarBoundary>
        <Canvas
          frameloop={visible ? "always" : "never"}
          camera={{ position: [0, 0.22, 1.15], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
          className="w-full h-full"
        >
          <Suspense fallback={<Loader />}>
            {/* Ambient light for balanced baseline illumination */}
            <ambientLight intensity={1.5} />

            {/* Dedicated Front Face Light - illuminates the face, eyes, and skin directly */}
            <directionalLight
              position={[0, 0.35, 2.0]}
              intensity={2.2}
              color="#ffffff"
            />

            {/* Soft side fill light */}
            <directionalLight
              position={[1.8, 1.2, 1.5]}
              intensity={1.2}
              color="#f1f5f9"
            />

            {/* Cyan Cyberpunk Rim light - highlights the hair & shoulders */}
            <pointLight
              position={[-1.8, 0.8, -1.0]}
              intensity={3.2}
              color="#38bdf8"
            />

            {/* Indigo/Purple Accent backlight */}
            <pointLight
              position={[1.8, -0.2, -1.0]}
              intensity={2.2}
              color="#818cf8"
            />

            <AvatarModel isSpeaking={isSpeaking} />
          </Suspense>
        </Canvas>
      </AvatarBoundary>
    </div>
  );
}
