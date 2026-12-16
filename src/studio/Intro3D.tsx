import { useEffect, useRef } from "react"
import {
  AmbientLight,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type Object3D,
} from "three"
import { site } from "../config/site"
import { LogoMark } from "../components/LogoMark"
import { useLocale } from "../i18n/locale"
import { createMarkRig } from "./markGeometry"

const END = 3.45

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function beat(elapsed: number, start: number, duration: number) {
  const t = clamp((elapsed - start) / duration, 0, 1)
  if (t < 0.42) return (t / 0.42) * 0.18
  return 0.18 + ((t - 0.42) / 0.58) * 0.82
}

type Rest = { x: number; y: number; z: number; rx: number; ry: number; rz: number }

function remember(node: Object3D) {
  node.userData.rest = {
    x: node.position.x,
    y: node.position.y,
    z: node.position.z,
    rx: node.rotation.x,
    ry: node.rotation.y,
    rz: node.rotation.z,
  } satisfies Rest
}

function place(node: Object3D | undefined, progress: number, from: Partial<Rest & { s: number }>) {
  if (!node) return
  const rest = node.userData.rest as Rest | undefined
  if (!rest) return
  const k = 1 - progress
  node.position.set(rest.x + (from.x ?? 0) * k, rest.y + (from.y ?? 0) * k, rest.z + (from.z ?? 0) * k)
  node.rotation.set(rest.rx + (from.rx ?? 0) * k, rest.ry + (from.ry ?? 0) * k, rest.rz + (from.rz ?? 0) * k)
  node.scale.setScalar(progress + (from.s ?? 1) * k)
  node.traverse((child) => {
    const material = (child as { material?: { transparent: boolean; opacity: number } }).material
    if (!material || Array.isArray(material)) return
    material.transparent = progress < 0.999
    material.opacity = progress
  })
}

export function Intro3D({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { dict, locale } = useLocale()
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flyerRef = useRef<HTMLDivElement>(null)
  const flatRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const tagRef = useRef<HTMLParagraphElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const revealRef = useRef(onReveal)
  const doneRef = useRef(onDone)
  revealRef.current = onReveal
  doneRef.current = onDone

  useEffect(() => {
    const canvas = canvasRef.current
    const flyer = flyerRef.current
    const flat = flatRef.current
    const copy = copyRef.current
    const word = wordRef.current
    const tag = tagRef.current
    const bar = barRef.current
    const scrim = scrimRef.current
    if (!canvas || !flyer || !flat || !copy || !word || !tag || !bar || !scrim) return

    let renderer: WebGLRenderer | null = null
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: false })
      if (!renderer.getContext()) {
        renderer.dispose()
        renderer = null
      }
    } catch {
      renderer = null
    }

    const scene = new Scene()
    const camera = new PerspectiveCamera(28, 1, 0.05, 40)
    const rig = renderer ? createMarkRig("#fff9f4", window.innerWidth < 800 ? "draft" : "fine") : null
    const builtin = rig?.wrapper.scale.x ?? 1
    const parts: Record<string, Object3D> = {}
    if (renderer && rig) {
      renderer.outputColorSpace = SRGBColorSpace
      renderer.setClearColor(0x000000, 0)
      scene.add(rig.wrapper)
      scene.add(new AmbientLight(0xfff6ee, 0.55))
      const key = new DirectionalLight(0xfff3e4, 2.4)
      key.position.set(-2.2, 2.8, 4.2)
      scene.add(key)
      const rim = new DirectionalLight(0xf26e2b, 1.35)
      rim.position.set(2.6, 0.2, 1.4)
      scene.add(rim)
      rig.wrapper.traverse((node) => {
        if (node.name) parts[node.name] = node
        remember(node)
      })
    }

    let revealed = false
    let finished = false
    let flying = false
    let raf = 0
    let backup = 0
    const started = performance.now()

    const resize = () => {
      if (!renderer) return
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (width < 2 || height < 2) return
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 800 ? 1.5 : 2))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    const aimAtFlyer = () => {
      if (!rig) return
      const rect = flyer.getBoundingClientRect()
      const width = window.innerWidth
      const height = window.innerHeight
      const nx = ((rect.left + rect.width / 2) / width) * 2 - 1
      const ny = -(((rect.top + rect.height / 2) / height) * 2 - 1)
      const distance = 5.15
      const halfH = Math.tan((camera.fov * Math.PI) / 360) * distance
      const halfW = halfH * camera.aspect
      camera.position.set(0, 0, distance)
      camera.lookAt(0, 0, 0)
      rig.wrapper.position.set(nx * halfW, ny * halfH, 0)
      rig.wrapper.rotation.set(0, 0, 0)
      const fitted = rig.height > 0 ? ((rect.height / height) * (2 * halfH)) / rig.height : 1
      rig.wrapper.scale.setScalar(builtin * fitted)
    }

    const apply = (elapsed: number) => {
      const horns = beat(elapsed, 0, 0.72)
      const spikes = beat(elapsed, 0.3, 0.5)
      const body = beat(elapsed, 0.46, 0.62)
      const sliceR = beat(elapsed, 0.8, 0.42)
      const sliceL = beat(elapsed, 0.86, 0.42)
      const gold = beat(elapsed, 1.02, 0.48)
      const wordP = beat(elapsed, 1.22, 0.42)
      const tagP = beat(elapsed, 1.46, 0.35)
      const barP = beat(elapsed, 1.61, 0.55)
      const fadeP = beat(elapsed, 2.16, 0.28)
      const scrimP = beat(elapsed, 2.16, 0.35)
      const flightP = clamp((elapsed - 2.51) / 0.9, 0, 1)
      const flightE = flightP < 0.5 ? 4 * flightP ** 3 : 1 - ((-2 * flightP + 2) ** 3) / 2
      const flatP = beat(elapsed, 1.28, 0.4)

      place(parts["hornL-pivot"], horns, { x: -130, ry: 1.15, rz: -0.45 })
      place(parts["hornR-pivot"], horns, { x: 130, ry: -1.15, rz: 0.45 })
      place(parts.spikeL, spikes, { y: 110, rx: -1.05, s: 0.7 })
      place(parts.spikeR, spikes, { y: 110, rx: -1.05, s: 0.7 })
      place(parts.body, body, { z: 220, rx: 0.95, s: 0.45 })
      place(parts.sliceL, sliceL, { x: -90, ry: 0.95, s: 0.8 })
      place(parts.sliceR, sliceR, { x: 90, ry: -0.95, s: 0.8 })
      place(parts.gold, gold, { y: -80, rx: 1.05, s: 0.6 })

      aimAtFlyer()
      word.style.opacity = String(wordP)
      word.style.transform = `perspective(700px) rotateX(${(1 - wordP) * 62}deg) translateY(${(1 - wordP) * 18}px)`
      tag.style.opacity = String(tagP)
      bar.style.transform = `scaleX(${barP})`
      copy.style.opacity = String(1 - fadeP)
      scrim.style.opacity = String(1 - scrimP)
      flat.style.opacity = String(flatP)
      canvas.style.opacity = String(1 - flatP)

      if (flightP > 0 && !flying) {
        flying = true
        const from = flyer.getBoundingClientRect()
        flyer.style.position = "fixed"
        flyer.style.left = `${from.left}px`
        flyer.style.top = `${from.top}px`
        flyer.style.width = `${from.width}px`
        flyer.style.height = `${from.height}px`
        flyer.style.margin = "0"
        flyer.style.zIndex = "90"
      }
      if (flying) {
        const mark = document.querySelector("[data-nav-mark]")?.getBoundingClientRect()
        const origin = flyer.dataset
        if (!origin.x) {
          origin.x = flyer.style.left
          origin.y = flyer.style.top
          origin.w = flyer.style.width
          origin.h = flyer.style.height
        }
        const x0 = Number.parseFloat(origin.x || "0")
        const y0 = Number.parseFloat(origin.y || "0")
        const w0 = Number.parseFloat(origin.w || "40")
        const h0 = Number.parseFloat(origin.h || "40")
        const x1 = mark?.left ?? 0
        const y1 = mark?.top ?? 0
        const w1 = mark?.width ?? 40
        const h1 = mark?.height ?? 40
        flyer.style.left = `${x0 + (x1 - x0) * flightE}px`
        flyer.style.top = `${y0 + (y1 - y0) * flightE}px`
        flyer.style.width = `${w0 + (w1 - w0) * flightE}px`
        flyer.style.height = `${h0 + (h1 - h0) * flightE}px`
      }

      if (!revealed && elapsed >= 2.16) {
        revealed = true
        revealRef.current()
      }
      if (renderer && rig) {
        resize()
        renderer.render(scene, camera)
      }
    }

    const finish = () => {
      if (finished) return
      finished = true
      window.cancelAnimationFrame(raf)
      window.clearInterval(backup)
      window.scrollTo(0, 0)
      doneRef.current()
    }

    const advance = (now = performance.now()) => {
      if (finished) return
      const elapsed = (now - started) / 1000
      apply(Math.min(elapsed, END))
      if (elapsed >= END) finish()
    }
    const loop = (now: number) => {
      advance(now)
      if (!finished) raf = window.requestAnimationFrame(loop)
    }
    const observer = new ResizeObserver(() => apply(Math.min((performance.now() - started) / 1000, END)))
    observer.observe(canvas)
    raf = window.requestAnimationFrame(loop)
    backup = window.setInterval(() => advance(), 80)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish()
    }
    window.addEventListener("keydown", onKey)

    return () => {
      finished = true
      window.cancelAnimationFrame(raf)
      window.clearInterval(backup)
      window.removeEventListener("keydown", onKey)
      observer.disconnect()
      rig?.geometries.forEach((geometry) => geometry.dispose())
      rig?.materials.forEach((material) => material.dispose())
      renderer?.dispose()
    }
  }, [])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] flex items-center justify-center"
      data-intro="3d"
      role="dialog"
      aria-modal="true"
      aria-label={`${site.name}. ${dict.intro.tagline}`}
    >
      <div ref={scrimRef} className="intro-scrim absolute inset-0 bg-canvas" />
      <div className="intro-dots absolute inset-0" aria-hidden="true" />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="relative flex flex-col items-center">
        <div ref={flyerRef} className="intro-flyer w-40 sm:w-52">
          <div ref={flatRef} style={{ opacity: 0 }}>
            <LogoMark className="h-auto w-full" motion="still" />
          </div>
        </div>
        <div ref={copyRef} className="intro-copy text-center">
          <div
            ref={wordRef}
            className="intro-word wordmark mt-6 text-2xl text-paper sm:text-3xl"
            style={{ opacity: 0 }}
          >
            {site.name}
          </div>
          <p ref={tagRef} className="intro-tag mt-2 text-sm text-muted" lang={locale} style={{ opacity: 0 }}>
            {dict.intro.tagline}
          </p>
        </div>
      </div>
      <div className="intro-bar-wrap absolute inset-x-0 bottom-0 h-1 bg-paper/10" aria-hidden="true">
        <div
          ref={barRef}
          className="intro-bar h-full origin-left"
          style={{ background: "linear-gradient(120deg,#E14329,#F26E2B 55%,#F9A226)", transform: "scaleX(0)" }}
        />
      </div>
    </div>
  )
}
