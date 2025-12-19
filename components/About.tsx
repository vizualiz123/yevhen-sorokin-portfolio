
import React, { useEffect, useRef, useState } from 'react';
import { FadeIn } from './FadeIn';
import { Code, Palette, Zap, Cpu } from 'lucide-react';
import { translations, Language } from '../translations';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

interface AboutProps {
  lang: Language;
}

export const About: React.FC<AboutProps> = ({ lang }) => {
  const t = translations[lang].about;
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const scrollRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const targetRotationRef = useRef(0);
  const [modelLoaded, setModelLoaded] = useState(false);

  const features = [
    { icon: <Zap className="w-5 h-5 md:w-6 md:h-6 text-orange-400" />, title: t.f1.title, desc: t.f1.desc },
    { icon: <Palette className="w-5 h-5 md:w-6 md:h-6 text-pink-500" />, title: t.f2.title, desc: t.f2.desc },
    { icon: <Code className="w-5 h-5 md:w-6 md:h-6 text-blue-400" />, title: t.f3.title, desc: t.f3.desc },
    { icon: <Cpu className="w-5 h-5 md:w-6 md:h-6 text-purple-400" />, title: t.f4.title, desc: t.f4.desc }
  ];

  useEffect(() => {
    const handleScroll = () => {
      scrollRotationRef.current = window.scrollY * 0.007;
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;
    const isMobile = window.innerWidth < 1024;
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 55); 
    
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xf97316, 40, 50);
    pointLight.position.set(0, 5, 10);
    scene.add(pointLight);

    const loader = new GLTFLoader();
    let mixer: THREE.AnimationMixer | null = null;
    const clock = new THREE.Clock();
    
    loader.load(
      'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb', 
      (gltf) => {
        const model = gltf.scene;
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.material = new THREE.MeshPhongMaterial({
              color: 0xec4899,
              wireframe: true,
              transparent: true,
              opacity: 0.18,
              emissive: 0xec4899,
              emissiveIntensity: 1.2
            });
          }
        });

        // Adjusted scales: Mobile increased 2x (from 3.8 to 7.6), Desktop increased slightly (from 5.85 to 7.2)
        const scale = isMobile ? 7.6 : 7.2;
        model.scale.set(scale, scale, scale);
        // Lowered position: Mobile from -5 to -14, Desktop from -12.5 to -16
        model.position.y = isMobile ? -14 : -16; 
        
        modelRef.current = model;
        scene.add(model);

        mixer = new THREE.AnimationMixer(model);
        const walkingClip = gltf.animations.find(clip => clip.name === 'Walking') || gltf.animations[0];
        if (walkingClip) {
          mixer.clipAction(walkingClip).play();
        }
        setModelLoaded(true);
      },
      undefined,
      (error) => {
        console.error('Error loading model:', error);
        setModelLoaded(true); 
      }
    );

    const bgParticleCount = 600;
    const particleGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(bgParticleCount * 3);
    const sizeArray = new Float32Array(bgParticleCount);

    for(let i = 0; i < bgParticleCount; i++) {
        posArray[i * 3] = (Math.random() - 0.5) * 130;
        posArray[i * 3 + 1] = (Math.random() - 0.5) * 130;
        posArray[i * 3 + 2] = (Math.random() - 0.5) * 130;
        sizeArray[i] = Math.random() < 0.8 ? 0.05 + Math.random() * 0.1 : 0.2 + Math.random() * 0.3;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particleGeo.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));

    const particleShaderMat = new THREE.ShaderMaterial({
        uniforms: { color: { value: new THREE.Color(0x999999) } },
        vertexShader: `
            attribute float size;
            void main() {
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = size * (300.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            void main() {
                if (length(gl_PointCoord - vec2(0.5, 0.5)) > 0.475) discard;
                gl_FragColor = vec4(color, 0.35);
            }
        `,
        transparent: true
    });
    
    const particlesMesh = new THREE.Points(particleGeo, particleShaderMat);
    scene.add(particlesMesh);

    const glowCount = 500;
    const glowGeo = new THREE.BufferGeometry();
    const glowPos = new Float32Array(glowCount * 3);
    const glowSpeeds = new Float32Array(glowCount);
    const glowRadii = new Float32Array(glowCount);
    const glowOffsets = new Float32Array(glowCount);
    const glowYOffsets = new Float32Array(glowCount);
    const glowSizes = new Float32Array(glowCount);

    for(let i = 0; i < glowCount; i++) {
        glowSpeeds[i] = 0.4 + Math.random() * 1.2;
        glowRadii[i] = 9 + Math.random() * 14; 
        glowOffsets[i] = Math.random() * Math.PI * 2;
        glowYOffsets[i] = (Math.random() - 0.5) * 20;
        glowSizes[i] = Math.random() < 0.9 ? 0.1 + Math.random() * 0.2 : 0.4 + Math.random() * 0.6;
    }

    glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
    glowGeo.setAttribute('aSize', new THREE.BufferAttribute(glowSizes, 1));

    const glowShaderMat = new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(0xf97316) }
        },
        vertexShader: `
            attribute float aSize;
            varying float vSize;
            void main() {
                vSize = aSize;
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = aSize * (450.0 / -mvPosition.z);
                gl_Position = projectionMatrix * mvPosition;
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            uniform float uTime;
            varying float vSize;
            void main() {
                float dist = length(gl_PointCoord - vec2(0.5, 0.5));
                float strength = 0.05 / dist - 0.1;
                strength = clamp(strength, 0.0, 1.0);
                
                float pulse = 0.8 + 0.2 * sin(uTime * 5.0 + vSize * 100.0);
                gl_FragColor = vec4(uColor, strength * pulse);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const glowMesh = new THREE.Points(glowGeo, glowShaderMat);
    scene.add(glowMesh);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = Date.now() * 0.001;
      
      if (mixer) mixer.update(delta);
      if (modelRef.current) {
        targetRotationRef.current += 0.004; 
        const combinedTarget = targetRotationRef.current + scrollRotationRef.current;
        currentRotationRef.current += (combinedTarget - currentRotationRef.current) * 0.07;
        modelRef.current.rotation.y = currentRotationRef.current;
      }

      glowShaderMat.uniforms.uTime.value = time;

      const positions = glowMesh.geometry.attributes.position.array as Float32Array;
      for(let i = 0; i < glowCount; i++) {
          const angle = time * glowSpeeds[i] + glowOffsets[i];
          const radius = glowRadii[i];
          positions[i * 3] = Math.cos(angle) * radius;
          positions[i * 3 + 1] = glowYOffsets[i] + Math.sin(time * 0.8 + glowOffsets[i]) * 4;
          positions[i * 3 + 2] = Math.sin(angle) * radius;
      }
      glowMesh.geometry.attributes.position.needsUpdate = true;

      particlesMesh.rotation.y += 0.0004;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      particleShaderMat.dispose();
      particleGeo.dispose();
      glowShaderMat.dispose();
      glowGeo.dispose();
    };
  }, []);

  return (
    <section id="about" className="min-h-screen flex flex-col items-center justify-center py-16 md:py-32 bg-[#050505] relative overflow-hidden scroll-mt-20">
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[700px] h-[700px] bg-pink-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[700px] h-[700px] bg-orange-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 relative z-10 w-full flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24 items-center">
          
          <div className="space-y-6 md:space-y-10 order-2 lg:order-1 flex flex-col justify-center text-center lg:text-left">
            <FadeIn>
              <h2 className="text-3xl md:text-6xl font-black text-white uppercase tracking-tighter mb-4 md:mb-8">{t.title}</h2>
              <p className="text-gray-300 text-sm md:text-xl leading-relaxed mb-4 md:mb-6 font-medium lg:px-0">{t.desc1}</p>
              <p className="text-gray-300 text-sm md:text-xl leading-relaxed font-medium lg:px-0">{t.desc2}</p>
            </FadeIn>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-5 mt-4 md:mt-10 lg:px-0">
              {features.map((feature, idx) => (
                <FadeIn key={idx} delay={idx * 100} direction="up" className="bg-white/5 p-4 md:p-6 rounded-2xl md:rounded-[2.5rem] border border-white/10 hover:border-orange-500/50 transition-all backdrop-blur-sm group shadow-xl">
                  <div className="bg-black w-8 h-8 md:w-12 md:h-12 rounded-xl flex items-center justify-center mb-3 mx-auto lg:mx-0 group-hover:scale-110 transition-transform border border-white/5">
                    {feature.icon}
                  </div>
                  <h3 className="text-white font-black mb-1 uppercase text-[10px] md:text-xs tracking-widest">{feature.title}</h3>
                  <p className="text-[10px] md:text-xs text-gray-500 leading-relaxed font-medium line-clamp-2 md:line-clamp-none">{feature.desc}</p>
                </FadeIn>
              ))}
            </div>
          </div>
          
          <div className="order-1 lg:order-2 h-[280px] md:h-[450px] lg:h-[750px] w-full relative flex items-center justify-center overflow-visible">
            <div ref={mountRef} className="w-full h-full relative z-20" />
            {!modelLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/10 via-orange-500/5 to-transparent rounded-full blur-3xl -z-10 transform scale-150 opacity-20" />
          </div>

        </div>
      </div>
    </section>
  );
};
