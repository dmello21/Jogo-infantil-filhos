import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { tts } from '../services/ttsService';

interface CharacterAvatar3DProps {
  size?: number;
  characterName?: string;
}

export const CharacterAvatar3D: React.FC<CharacterAvatar3DProps> = ({ size = 120, characterName = 'Tia Mel' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const isSpeakingRef = useRef<boolean>(false);
  const mouthMeshRef = useRef<THREE.Mesh | null>(null);
  const headMeshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.z = 4.8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const pointLight = new THREE.DirectionalLight(0xfff5ea, 1.2);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // 3. Character Head Group
    const group = new THREE.Group();
    scene.add(group);

    // Head (Sphere)
    const headGeometry = new THREE.SphereGeometry(1.2, 32, 32);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd1b3, // Warm skin tone
      roughness: 0.3,
      metalness: 0.1,
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    headMeshRef.current = head;
    group.add(head);

    // Nurse Hat / Cap (Cone/Cylinder top)
    const hatGeo = new THREE.CylinderGeometry(0.7, 0.8, 0.4, 32);
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const hat = new THREE.Mesh(hatGeo, hatMat);
    hat.position.set(0, 1.25, 0);
    group.add(hat);

    // Red Cross on Hat
    const crossGeo = new THREE.BoxGeometry(0.3, 0.1, 0.1);
    const crossMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const cross1 = new THREE.Mesh(crossGeo, crossMat);
    cross1.position.set(0, 1.25, 0.4);
    group.add(cross1);

    const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.1), crossMat);
    cross2.position.set(0, 1.25, 0.4);
    group.add(cross2);

    // Eyes (Left & Right Spheres)
    const eyeGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.1 });

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.38, 0.25, 1.05);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.38, 0.25, 1.05);
    group.add(rightEye);

    // Cheeks (Pink Spheres)
    const cheekGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5, transparent: true, opacity: 0.6 });

    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.6, -0.05, 0.95);
    group.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.6, -0.05, 0.95);
    group.add(rightCheek);

    // Mouth (Box / Ellipse that stretches when speaking)
    const mouthGeo = new THREE.BoxGeometry(0.35, 0.12, 0.1);
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.3 });
    const mouth = new THREE.Mesh(mouthGeo, mouthMat);
    mouth.position.set(0, -0.35, 1.08);
    mouthMeshRef.current = mouth;
    group.add(mouth);

    // 4. TTS State Subscription
    const unsub = tts.subscribeState(speaking => {
      isSpeakingRef.current = speaking;
    });

    // 5. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle floating / breathing idle animation
      group.position.y = Math.sin(elapsedTime * 2.5) * 0.08;
      group.rotation.y = Math.sin(elapsedTime * 1.5) * 0.05;

      // Real-time facial reaction during speech
      if (mouthMeshRef.current) {
        if (isSpeakingRef.current) {
          // Fast vertical scaling for talking mouth
          const mouthOpen = Math.abs(Math.sin(elapsedTime * 18)) * 2.2 + 0.4;
          mouthMeshRef.current.scale.set(1.2, mouthOpen, 1);
          // Head bobbing with speech
          group.rotation.z = Math.sin(elapsedTime * 12) * 0.04;
        } else {
          // Smiling resting mouth
          mouthMeshRef.current.scale.set(1, 1, 1);
          group.rotation.z = 0;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      unsub();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [size]);

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      <div
        ref={mountRef}
        className="rounded-full shadow-lg bg-gradient-to-b from-sky-100 to-pink-100 border-4 border-white cursor-pointer transform hover:scale-105 transition-transform"
        title={`Avatar 3D de ${characterName} (Reage em tempo real à voz)`}
      />
      <div className="mt-1.5 px-3 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-black text-sky-900 shadow-xs border border-sky-200">
        {characterName} 🎙️ 3D
      </div>
    </div>
  );
};
