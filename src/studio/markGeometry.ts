import {
  Box3,
  BufferGeometry,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  Vector3,
} from "three"
import { markPaths, type MarkPart } from "./markPaths"
import { parseSvgPath, type PathCommand } from "./svgShape"

export type MarkQuality = "fine" | "draft"

const CENTER = 256

type PartSpec = {
  id: MarkPart
  color: string
  depth: number
  bevel: number
  z: number
  roughness: number
  metalness: number
  horn: boolean
  pivot?: { x: number; y: number }
}

const PARTS: PartSpec[] = [
  { id: "body", color: "#e14329", depth: 78, bevel: 4.2, z: 0, roughness: 0.36, metalness: 0.2, horn: false },
  { id: "sliceL", color: "#f26e2b", depth: 40, bevel: 2.2, z: 28, roughness: 0.4, metalness: 0.12, horn: false },
  { id: "sliceR", color: "#f26e2b", depth: 40, bevel: 2.2, z: 28, roughness: 0.4, metalness: 0.12, horn: false },
  { id: "gold", color: "#f9a226", depth: 34, bevel: 2.4, z: 48, roughness: 0.26, metalness: 0.48, horn: false },
  { id: "spikeL", color: "#fff9f4", depth: 18, bevel: 1.1, z: 66, roughness: 0.44, metalness: 0.08, horn: true },
  { id: "spikeR", color: "#fff9f4", depth: 18, bevel: 1.1, z: 66, roughness: 0.44, metalness: 0.08, horn: true },
  { id: "hornL", color: "#fff9f4", depth: 16, bevel: 1, z: 74, roughness: 0.38, metalness: 0.12, horn: true, pivot: { x: 151.4, y: 102 } },
  { id: "hornR", color: "#fff9f4", depth: 16, bevel: 1, z: 74, roughness: 0.38, metalness: 0.12, horn: true, pivot: { x: 358.1, y: 94.9 } },
]

function shapeFrom(commands: PathCommand[]) {
  const shape = new Shape()
  for (const command of commands) {
    if (command.op === "M") shape.moveTo(command.x - CENTER, CENTER - command.y)
    else if (command.op === "L") shape.lineTo(command.x - CENTER, CENTER - command.y)
    else if (command.op === "C") {
      shape.bezierCurveTo(
        command.x1 - CENTER,
        CENTER - command.y1,
        command.x2 - CENTER,
        CENTER - command.y2,
        command.x - CENTER,
        CENTER - command.y,
      )
    }
  }
  return shape
}

export function createMarkRig(horn: string, quality: MarkQuality) {
  const curveSegments = quality === "fine" ? 10 : 4
  const bevelSegments = quality === "fine" ? 2 : 1
  const holder = new Group()
  const geometries: BufferGeometry[] = []
  const materials: MeshStandardMaterial[] = []
  let hornL: Group | null = null
  let hornR: Group | null = null

  for (const part of PARTS) {
    const geometry = new ExtrudeGeometry(shapeFrom(parseSvgPath(markPaths[part.id])), {
      depth: part.depth,
      bevelEnabled: true,
      bevelThickness: part.bevel,
      bevelSize: part.bevel * 0.65,
      bevelSegments,
      curveSegments,
    })
    geometry.translate(0, 0, -part.depth / 2)
    geometries.push(geometry)
    const lit = part.id === "gold" || part.id === "body" || part.id === "sliceL" || part.id === "sliceR"
    const material = lit
      ? new MeshPhysicalMaterial({
          color: new Color(part.color),
          roughness: part.id === "gold" ? 0.2 : 0.32,
          metalness: part.id === "gold" ? 0.74 : 0.24,
          clearcoat: part.id === "gold" ? 0.62 : 0.22,
          clearcoatRoughness: 0.28,
          envMapIntensity: 1.15,
          side: DoubleSide,
        })
      : new MeshStandardMaterial({
          color: new Color(horn),
          roughness: part.roughness,
          metalness: part.metalness,
          envMapIntensity: 0.85,
          side: DoubleSide,
        })
    material.userData.horn = part.horn
    materials.push(material)
    const mesh = new Mesh(geometry, material)
    mesh.name = part.id

    if (part.pivot) {
      const px = part.pivot.x - CENTER
      const py = CENTER - part.pivot.y
      const pivot = new Group()
      pivot.name = `${part.id}-pivot`
      pivot.position.set(px, py, part.z)
      mesh.position.set(-px, -py, 0)
      pivot.add(mesh)
      holder.add(pivot)
      if (part.id === "hornL") hornL = pivot
      if (part.id === "hornR") hornR = pivot
    } else {
      mesh.position.z = part.z
      holder.add(mesh)
    }
  }

  const bounds = new Box3().setFromObject(holder)
  const center = bounds.getCenter(new Vector3())
  const size = bounds.getSize(new Vector3())
  holder.position.set(-center.x, -center.y, -center.z)
  const wrapper = new Group()
  wrapper.name = "mark"
  const scale = 2.45 / Math.max(size.x, 0.001)
  wrapper.scale.setScalar(scale)
  wrapper.add(holder)

  return {
    wrapper,
    hornL,
    hornR,
    geometries,
    materials,
    width: size.x * scale,
    height: size.y * scale,
    depth: size.z * scale,
  }
}
