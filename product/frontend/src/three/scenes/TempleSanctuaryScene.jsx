import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/**
 * Sacred Temple Sanctuary — Golden Hour 3D Scene.
 * Inspired by luxury pilgrimage & heritage WebGL scenes: tiered sandstone
 * shikhara silhouettes, warm sanctum glow, volumetric diagonal light shafts,
 * animated floating diya lanterns, and a reflective river ghat surface.
 */

function TempleTower({ x = 0, z = -6, scale = 1, color = '#5e3d28', glowColor = '#ffd080' }) {
  const tiers = [
    { w: 3.6, h: 1.5, y: 0.75 },
    { w: 2.9, h: 1.2, y: 2.1 },
    { w: 2.25, h: 1.1, y: 3.25 },
    { w: 1.65, h: 1.0, y: 4.3 },
    { w: 1.05, h: 0.85, y: 5.2 },
  ]
  return (
    <group position={[x, -1.2, z]} scale={scale}>
      {/* Wide stepped ghat plinth */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[5.8, 0.7, 3.6]} />
        <meshStandardMaterial color="#3c261b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.08, 0.1]}>
        <boxGeometry args={[4.6, 0.3, 2.8]} />
        <meshStandardMaterial color="#4a2f20" roughness={0.9} />
      </mesh>

      {/* Tiered shikhara body */}
      {tiers.map((t, i) => (
        <mesh key={i} position={[0, t.y, 0]}>
          <boxGeometry args={[t.w, t.h, t.w * 0.68]} />
          <meshStandardMaterial color={color} roughness={0.82} metalness={0.08} />
        </mesh>
      ))}

      {/* Decorative brass amalaka & kalasha finial */}
      <mesh position={[0, 5.82, 0]} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[0.55, 16, 12]} />
        <meshStandardMaterial color={glowColor} roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, 6.45, 0]}>
        <coneGeometry args={[0.22, 0.9, 12]} />
        <meshStandardMaterial color={glowColor} roughness={0.25} metalness={0.88} />
      </mesh>

      {/* Glowing sanctum doorway */}
      <mesh position={[0, 0.95, 1.24]}>
        <planeGeometry args={[0.92, 1.55]} />
        <meshBasicMaterial color={glowColor} transparent opacity={0.82} />
      </mesh>
      <mesh position={[0, 1.1, 1.28]}>
        <circleGeometry args={[1.45, 24]} />
        <meshBasicMaterial
          color="#ffba5a"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function GodRays({ color = '#ffd996' }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.z = -0.34 + Math.sin(state.clock.elapsedTime * 0.14) * 0.03
  })
  return (
    <group ref={ref} position={[3.8, 5.4, -7.5]}>
      {[-2.2, 0, 2.3].map((offset, i) => (
        <mesh key={i} position={[offset, 0, i * -0.4]}>
          <planeGeometry args={[1.35 + i * 0.3, 18]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.075 - i * 0.012}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

function FloatingDiyas({ count = 42 }) {
  const ref = useRef()
  const seeds = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        x: (Math.random() - 0.5) * 18,
        y: -1.1 + Math.random() * 5.8,
        z: -4.5 + Math.random() * 10,
        speed: 0.18 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        scale: 0.045 + Math.random() * 0.06,
      })),
    [count],
  )

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      const s = seeds[i]
      m.position.y = s.y + ((t * s.speed) % 3.2) * 0.65
      m.position.x = s.x + Math.sin(t * 0.6 + s.phase) * 0.32
      m.scale.setScalar(s.scale * (0.85 + Math.sin(t * 3.1 + s.phase) * 0.18))
    })
  })

  return (
    <group ref={ref}>
      {seeds.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? '#ffe5a8' : '#ffb84d'}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function SacredRiver({ biome }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = -1.55 + Math.sin(state.clock.elapsedTime * 0.4) * 0.03
    }
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 2]}>
      <planeGeometry args={[52, 26, 24, 16]} />
      <meshStandardMaterial
        color={biome.deep || '#142030'}
        roughness={0.22}
        metalness={0.72}
      />
    </mesh>
  )
}

export default function TempleSanctuaryScene({ biome }) {
  const group = useRef()
  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.06) * 0.045
    }
  })

  return (
    <group ref={group}>
      {/* Golden sun halo behind central shikhara */}
      <mesh position={[0, 3.2, -13.5]}>
        <circleGeometry args={[3.4, 36]} />
        <meshBasicMaterial color={biome.sun} transparent opacity={0.82} />
      </mesh>
      <mesh position={[0, 3.2, -14]}>
        <circleGeometry args={[8.5, 36]} />
        <meshBasicMaterial
          color={biome.accent}
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <GodRays color={biome.sun} />

      {/* Central grand temple + flanking shrines */}
      <TempleTower x={0} z={-7.8} scale={1.18} color="#4e3222" glowColor="#ffd27f" />
      <TempleTower x={-5.8} z={-9.5} scale={0.76} color="#3b261c" glowColor="#ffbd6b" />
      <TempleTower x={6.1} z={-9.8} scale={0.72} color="#3b261c" glowColor="#ffbd6b" />

      <SacredRiver biome={biome} />
      <FloatingDiyas count={44} />
    </group>
  )
}
