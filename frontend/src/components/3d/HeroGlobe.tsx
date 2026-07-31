import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

export default function HeroGlobe() {
  const pointsRef = useRef<THREE.Points>(null!)

  const [positions, colors] = useMemo(() => {
    const count = 4000
    const pos = new Float32Array(count * 3)
    const cols = new Float32Array(count * 3)

    const color1 = new THREE.Color('#6C5CE7') // Purple
    const color2 = new THREE.Color('#00CEC9') // Teal
    const color3 = new THREE.Color('#A855F7') // AI Purple

    for (let i = 0; i < count; i++) {
      const u = Math.random()
      const v = Math.random()
      const theta = u * 2.0 * Math.PI
      const phi = Math.acos(2.0 * v - 1.0)
      const r = 2.5 + (Math.random() - 0.5) * 0.1 // spherical shell thickness

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)

      const t = Math.random()
      const blended = t < 0.33 ? color1.clone().lerp(color2, t * 3) : 
                      t < 0.66 ? color2.clone().lerp(color3, (t - 0.33) * 3) : 
                                 color3.clone().lerp(color1, (t - 0.66) * 3)

      cols[i * 3] = blended.r
      cols[i * 3 + 1] = blended.g
      cols[i * 3 + 2] = blended.b
    }

    return [pos, cols]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const time = state.clock.getElapsedTime()
    pointsRef.current.rotation.y = time * 0.08
    pointsRef.current.rotation.x = time * 0.04
    
    // Parallax response to mouse
    const mouseX = state.mouse.x * 0.5
    const mouseY = state.mouse.y * 0.5
    pointsRef.current.rotation.y += (mouseX - pointsRef.current.rotation.y) * 0.05
    pointsRef.current.rotation.x += (mouseY - pointsRef.current.rotation.x) * 0.05
  })

  return (
    <Points ref={pointsRef} positions={positions} colors={colors} stride={3}>
      <PointMaterial
        transparent
        vertexColors
        size={0.035}
        sizeAttenuation
        depthWrite={false}
        opacity={0.8}
      />
    </Points>
  )
}
