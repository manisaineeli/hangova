import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * Himalayan Aurora — Procedural GLSL Ribbon Curtain 3D Scene.
 * Custom shader animating emerald, sage & champagne-tipped aurora waves across
 * a serene star-dusted midnight mountain sky.
 */

function AuroraRibbon({ y = 4.6, z = -12, phase = 0, tintA = '#42b89a', tintB = '#d6b77a' }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: phase },
          uColorA: { value: new THREE.Color(tintA) },
          uColorB: { value: new THREE.Color(tintB) },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.z += sin(p.x * 0.24 + uTime * 0.45 + uPhase) * 1.4;
            p.z += cos(p.x * 0.13 - uTime * 0.28 + uPhase * 2.0) * 0.85;
            p.y += sin(p.x * 0.18 + uTime * 0.35 + uPhase) * 0.45;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uPhase;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec2 vUv;
          void main() {
            float wave = sin(vUv.x * 20.0 + uTime * 0.8 + uPhase) * 0.5 + 0.5;
            float shimmer = sin(vUv.x * 46.0 - uTime * 1.3 + uPhase) * 0.5 + 0.5;
            float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
            float edgeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
            float alpha = edgeX * edgeY * (0.28 + 0.32 * wave + 0.16 * shimmer);
            vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.9, vUv.y));
            gl_FragColor = vec4(col, alpha * 0.72);
            #include <colorspace_fragment>
          }
        `,
      }),
    [phase, tintA, tintB],
  )

  useFrame((_, delta) => {
    mat.uniforms.uTime.value += delta
  })

  return (
    <mesh position={[0, y, z]} rotation={[-0.18, 0, 0]} material={mat}>
      <planeGeometry args={[36, 5.2, 80, 12]} />
    </mesh>
  )
}

function Starfield({ count = 320 }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44
      arr[i * 3 + 1] = 0.5 + Math.random() * 14
      arr[i * 3 + 2] = -6 - Math.random() * 18
    }
    return arr
  }, [count])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#f4f0e8"
        size={0.075}
        transparent
        opacity={0.78}
        depthWrite={false}
      />
    </points>
  )
}

function NightPeak({ z, height, width, seed, color }) {
  const geo = useMemo(() => {
    const segs = 48
    const pos = []
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs
      const t1 = (i + 1) / segs
      const x0 = (t0 - 0.5) * width
      const x1 = (t1 - 0.5) * width
      const h0 =
        height +
        Math.sin(t0 * 6.4 + seed) * 1.1 +
        Math.sin(t0 * 14.3 + seed * 1.7) * 0.6
      const h1 =
        height +
        Math.sin(t1 * 6.4 + seed) * 1.1 +
        Math.sin(t1 * 14.3 + seed * 1.7) * 0.6
      pos.push(x0, -6, 0, x1, -6, 0, x1, h1, 0, x0, -6, 0, x1, h1, 0, x0, h0, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    return g
  }, [height, width, seed])

  return (
    <mesh geometry={geo} position={[0, 0, z]}>
      <meshBasicMaterial color={color} />
    </mesh>
  )
}

export default function AuroraPeaksScene({ biome }) {
  const group = useRef()
  useFrame((state) => {
    if (group.current) {
      group.current.position.x = Math.sin(state.clock.elapsedTime * 0.08) * 0.25
    }
  })

  return (
    <group ref={group}>
      <Starfield count={320} />
      <AuroraRibbon y={4.8} z={-14} phase={0} tintA={biome.accent} tintB={biome.accent2} />
      <AuroraRibbon y={5.6} z={-11.5} phase={2.1} tintA="#5eead4" tintB={biome.accent2} />
      <NightPeak z={-12} width={44} height={0.9} seed={0.8} color="#162933" />
      <NightPeak z={-8} width={38} height={0.35} seed={2.9} color="#0f1e28" />
      <NightPeak z={-4.5} width={34} height={-0.35} seed={5.2} color="#0a141c" />
    </group>
  )
}
