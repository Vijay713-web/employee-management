import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

export default function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null!)

  const [positions, colors] = useMemo(() => {
    const count = 3000
    const pos = new Float32Array(count * 3)
    const cols = new Float32Array(count * 3)

    const color1 = new THREE.Color('#6C5CE7') // Purple
    const color2 = new THREE.Color('#00CEC9') // Teal

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15

      const blended = Math.random() > 0.5 ? color1 : color2
      cols[i * 3] = blended.r
      cols[i * 3 + 1] = blended.g
      cols[i * 3 + 2] = blended.b
    }

    return [pos, cols]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.getElapsedTime()
    pointsRef.current.rotation.y = time * 0.02
    pointsRef.current.rotation.x = time * 0.01
  })

  return (
    <Points ref={pointsRef} positions={positions} colors={colors} stride={3}>
      <PointMaterial
        transparent
        vertexColors
        size={0.02}
        sizeAttenuation
        depthWrite={false}
        opacity={0.3}
      />
    </Points>
  )
}
