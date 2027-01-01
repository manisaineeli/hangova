import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * HanGOvaa Imperial — Signature Luxury Astrolabe & Horizon 3D Scene.
 * Midnight Navy #101C27 + Champagne Gold #D6B77A orbital compass rings floating
 * calmly above a reflective geometric horizon grid with subtle gold motes.
 */

function Astrolabe({ color = '#d6b77a', inner = '#426b66' }) {
  const r1 = useRef()
  const r2 = useRef()
  const r3 = useRef()
  const core = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (r1.current) {
      r1.current.rotation.z = t * 0.08
      r1.current.rotation.x = 0.62 + Math.sin(t * 0.25) * 0.08
    }
    if (r2.current) {
      r2.current.rotation.y = -t * 0.14
      r2.current.rotation.x = 1.15
    }
    if (r3.current) {
      r3.current.rotation.y = t * 0.2
      r3.current.rotation.z = t * 0.11
    }
    if (core.current) {
      core.current.rotation.y = t * 0.25
      core.current.rotation.x = Math.sin(t * 0.35) * 0.2
    }
  })

  return (
    <group position={[0, 1.8, -5.8]}>
      {/* Halo glow */}
      <mesh position={[0, 0, -1.6]}>
        <circleGeometry args={[5.8, 40]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={r1}>
        <torusGeometry args={[3.4, 0.045, 14, 96]} />
        <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
      </mesh>

      <mesh ref={r2}>
        <torusGeometry args={[2.55, 0.032, 14, 84]} />
        <meshStandardMaterial color="#e8d3a4" metalness={0.82} roughness={0.28} />
      </mesh>

      <mesh ref={r3}>
        <torusGeometry args={[1.65, 0.025, 12, 64]} />
        <meshStandardMaterial color={inner} metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Faceted champagne-gold compass gem */}
      <mesh ref={core}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={color}
          metalness={0.92}
          roughness={0.14}
          emissive="#5c461a"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  )
}

function GoldMotes({ count = 180, color = '#e4ca95' }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 28
      arr[i * 3 + 1] = -1 + Math.random() * 10
      arr[i * 3 + 2] = -2 - Math.random() * 16
    }
    return arr
  }, [count])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.02
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.05}
        transparent
        opacity={0.62}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default function RoyalHorizonScene({ biome }) {
  return (
    <group>
      <Astrolabe color={biome.accent} inner={biome.accent2} />
      <GoldMotes count={180} color={biome.sun} />
      {/* Calm horizon plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, -4]}>
        <planeGeometry args={[56, 36]} />
        <meshStandardMaterial color="#0b151e" roughness={0.35} metalness={0.65} />
      </mesh>
      <gridHelper
        args={[52, 26, '#4d3e23', '#1d2d3b']}
        position={[0, -2.06, -4]}
      />
    </group>
  )
}
