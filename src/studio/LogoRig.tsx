import { useEffect, useRef, useState } from "react"
import {
  ACESFilmicToneMapping,
  BackSide,
  CircleGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  WebGLRenderer,
  Float32BufferAttribute,
  BoxGeometry,
  Group,
  TorusGeometry,
} from "three"
import { LogoMark } from "../components/LogoMark"
import { createMarkRig } from "./markGeometry"

const stageHorn = "#fff9f4"

function studioTexture(renderer: WebGLRenderer) {
  const room = new Scene()
  const sphere = new SphereGeometry(10, 24, 16)
  const position = sphere.attributes.position
  const top = new Color("#3a2924")
  const bottom = new Color("#07060a")
  const mix = new Color()
  const colors: number[] = []
  for (let index = 0; index < position.count; index += 1) {
    const lift = Math.min(1, Math.max(0, position.getY(index) / 10 * 0.5 + 0.5))
    mix.copy(bottom).lerp(top, lift)
    colors.push(mix.r, mix.g, mix.b)
  }
  sphere.setAttribute("color", new Float32BufferAttribute(colors, 3))
  room.add(new Mesh(sphere, new MeshBasicMaterial({ vertexColors: true, side: BackSide })))

  const lamp = (hex: string, intensity: number, x: number, y: number, z: number, w: number, h: number) => {
    const mesh = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(intensity), side: DoubleSide }),
    )
    mesh.position.set(x, y, z)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  lamp("#fff2dc", 6.5, -2.4, 2.6, 2.4, 3.4, 2.1)
  lamp("#e14329", 3.4, 2.8, 0.3, -1.6, 1.3, 2.6)
  lamp("#f9a226", 2.2, -0.2, -2.4, 1.8, 2.8, 1.2)

  const pmrem = new PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  sphere.dispose()
  room.traverse((node) => {
    const mesh = node as Mesh
    if (mesh.isMesh) {
      mesh.geometry.dispose()
      const material = mesh.material
      if (!Array.isArray(material)) material.dispose()
    }
  })
  return target.texture
}

export function LogoRig({ dir }: { dir: "rtl" | "ltr" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: false })
    } catch {
      setFailed(true)
      return
    }
    if (!renderer.getContext()) {
      renderer.dispose()
      setFailed(true)
      return
    }

    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.setClearColor(0x000000, 0)

    const scene = new Scene()
    scene.environment = studioTexture(renderer)
    const camera = new PerspectiveCamera(30, 1, 0.05, 40)
    const quality = window.innerWidth < 800 ? "draft" : "fine"
    const rig = createMarkRig(stageHorn, quality)
    scene.add(rig.wrapper)

    scene.add(new HemisphereLight(0xfff4e8, 0x1a1214, 0.62))
    const key = new DirectionalLight(0xfff2dc, 2.4)
    key.position.set(-2.6, 3.4, 4.2)
    scene.add(key)
    const fill = new DirectionalLight(0xf9a226, 0.55)
    fill.position.set(3.1, 0.6, 2.4)
    scene.add(fill)
    const rim = new DirectionalLight(0xe14329, 1.35)
    rim.position.set(0.8, 1.6, -3.6)
    scene.add(rim)

    const floorY = -rig.height / 2 - 0.2
    const shadow = new Mesh(
      new CircleGeometry(1.55, 48),
      new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = floorY + 0.01
    scene.add(shadow)
    const ring = new Mesh(
      new TorusGeometry(1.42, 0.011, 12, 96),
      new MeshStandardMaterial({
        color: "#f9a226",
        metalness: 0.72,
        roughness: 0.22,
        emissive: "#e14329",
        emissiveIntensity: 0.22,
      }),
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = floorY + 0.08
    scene.add(ring)

    const bench = new Group()
    const plinthGeometry = new BoxGeometry(0.46, 0.1, 0.28)
    const plinths: MeshStandardMaterial[] = []
    ;[-0.72, 0, 0.72].forEach((x, index) => {
      const material = new MeshStandardMaterial({
        color: new Color("#241c22"),
        roughness: 0.45,
        metalness: 0.35,
        emissive: new Color(index === 1 ? "#f9a226" : "#e14329"),
        emissiveIntensity: 0.18,
      })
      plinths.push(material)
      const mesh = new Mesh(plinthGeometry, material)
      mesh.position.set(x, floorY + 0.1, 0.95)
      bench.add(mesh)
    })
    const rail = new Mesh(
      new BoxGeometry(1.9, 0.025, 0.025),
      new MeshStandardMaterial({ color: "#f9a226", emissive: "#f9a226", emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.4 }),
    )
    rail.position.set(0, floorY + 0.16, 0.95)
    bench.add(rail)
    const packet = new Mesh(
      new SphereGeometry(0.045, 16, 12),
      new MeshStandardMaterial({ color: "#fff4e4", emissive: "#f9a226", emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.1 }),
    )
    const packetStart = dir === "rtl" ? 0.72 : -0.72
    packet.position.set(packetStart, floorY + 0.24, 0.95)
    bench.add(packet)
    scene.add(bench)

    const fit = Math.max(rig.width, rig.height) * 0.72
    const distance = fit / Math.tan((30 * Math.PI) / 360)
    camera.position.set(0, rig.height * 0.02, distance)
    camera.lookAt(0, -0.05, 0)

    const pointer = { x: 0, y: 0 }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let visible = true
    let frame = 0

    const draw = (time: number) => {
      const seconds = time / 1000
      if (reduced) {
        rig.wrapper.rotation.y = -0.55
        rig.wrapper.rotation.x = 0.22
        if (rig.hornL) rig.hornL.rotation.z = 0.18
        if (rig.hornR) rig.hornR.rotation.z = -0.18
      } else {
        rig.wrapper.rotation.y = Math.sin(seconds * 0.28) * 0.4 + pointer.y
        rig.wrapper.rotation.x = 0.18 + pointer.x
        const beat = Math.sin(seconds * 1.7)
        if (rig.hornL) rig.hornL.rotation.z = beat * 0.22
        if (rig.hornR) rig.hornR.rotation.z = -beat * 0.22
        ring.rotation.z = seconds * 0.18
        const travel = (seconds % 3.6) / 3.6
        packet.position.x = packetStart + travel * (dir === "rtl" ? -1.44 : 1.44)
        plinths.forEach((material, index) => {
          const x = [-0.72, 0, 0.72][index]
          const glow = Math.max(0, 1 - Math.abs(packet.position.x - x) / 0.5)
          material.emissiveIntensity = 0.12 + glow * 0.9
        })
      }
      renderer.render(scene, camera)
    }

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (width < 2 || height < 2) return
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 800 ? 1.5 : 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      draw(performance.now())
    }

    const onMove = (event: PointerEvent) => {
      if (reduced) return
      const rect = canvas.getBoundingClientRect()
      pointer.y = ((event.clientX - rect.left) / rect.width - 0.5) * 0.55
      pointer.x = ((event.clientY - rect.top) / rect.height - 0.5) * -0.28
    }
    const onLeave = () => {
      pointer.x = 0
      pointer.y = 0
    }
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerleave", onLeave)

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) draw(performance.now())
    })
    intersection.observe(canvas)
    const loop = (time: number) => {
      frame = window.requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      draw(time)
    }
    resize()
    if (reduced) draw(0)
    else frame = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersection.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      rig.geometries.forEach((geometry) => geometry.dispose())
      rig.materials.forEach((material) => material.dispose())
      plinthGeometry.dispose()
      rail.geometry.dispose()
      ;(rail.material as MeshStandardMaterial).dispose()
      packet.geometry.dispose()
      ;(packet.material as MeshStandardMaterial).dispose()
      plinths.forEach((material) => material.dispose())
      shadow.geometry.dispose()
      ;(shadow.material as MeshBasicMaterial).dispose()
      ring.geometry.dispose()
      ;(ring.material as MeshStandardMaterial).dispose()
      scene.environment?.dispose()
      renderer.dispose()
    }
  }, [dir])

  if (failed) {
    return (
      <div className="grid h-full place-items-center">
        <LogoMark className="bay-mark h-auto" motion="still" />
      </div>
    )
  }

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden="true" />
}
