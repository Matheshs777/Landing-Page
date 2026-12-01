import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { SkeletonUtils } from 'three-stdlib'
import * as THREE from 'three'
import { VEHICLES } from '../config/vehicles'

/**
 * One authored GLB per vehicle, plus a lower-detail compact LOD derived from
 * the same source. The compact file keeps the authored materials and UVs; it
 * only carries fewer triangles and smaller textures. The hero, configurator
 * and editorial thumbnails request the compact LOD on every viewport; the two
 * scroll-driven stages use the full file on desktop.
 *
 * Nothing here touches materials. The only transform applied is a uniform
 * scale to the real-world length declared in config (the automobile file is
 * authored at roughly 1:96), plus centring on X/Z and seating the lowest
 * point on the studio floor. Geometry, UVs, textures and material values are
 * exactly as authored in the GLB.
 */
export function useVehicleModel(id, compact = false) {
  const key = id === 'vx01' ? 'car' : id === 'r01' ? 'bike' : id
  const vehicle = VEHICLES[key] ?? VEHICLES.car
  const modelUrl =
    (compact && vehicle.modelCompactUrl) || vehicle.modelUrl

  useGLTF.preload(modelUrl, '/draco/')
  const { scene } = useGLTF(modelUrl, '/draco/')

  return useMemo(() => {
    const root = SkeletonUtils.clone(scene)

    let box = new THREE.Box3().setFromObject(root)
    const size = box.getSize(new THREE.Vector3())
    const longest = Math.max(size.x, size.z)
    if (vehicle.length && longest > 0) {
      const factor = vehicle.length / longest
      if (Math.abs(factor - 1) > 0.001) {
        root.scale.setScalar(factor)
        root.updateMatrixWorld(true)
        box = new THREE.Box3().setFromObject(root)
      }
    }

    const center = box.getCenter(new THREE.Vector3())

    root.traverse((object) => {
      if (!object.isMesh) return
      object.castShadow = true
      object.receiveShadow = false
    })

    return {
      root,
      vehicle,
      offset: [-center.x, -box.min.y, -center.z],
    }
  }, [scene, vehicle])
}
