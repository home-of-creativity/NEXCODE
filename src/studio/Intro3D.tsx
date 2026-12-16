import { useEffect, useRef } from "react"
import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three"
import { site } from "../config/site"
import { useLocale } from "../i18n/locale"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion"
import { createMarkRig } from "./markGeometry"

const WRITE_AT = 1.15
const LETTER = 0.16
const TAG_FADE = 0.4
const HOLD = 0.5
const FLIGHT = 0.9

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function smooth(value: number) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

export function Intro3D({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const reduced = usePrefersReducedMotion()
  const { dict, locale } = useLocale()
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wordRef = useRef<HTMLParagraphElement>(null)
  const tagRef = useRef<HTMLParagraphElement>(null)
  const revealRef = useRef(onReveal)
  const doneRef = useRef(onDone)
  revealRef.current = onReveal
  doneRef.current = onDone
  const letters = site.name.split("")
  const writeEnd = WRITE_AT + letters.length * LETTER
  const tagAt = writeEnd + 0.12
  const flightAt = tagAt + TAG_FADE + HOLD
  const end = flightAt + FLIGHT

  useEffect(() => {
    const canvas = canvasRef.current
    const word = wordRef.current
    const tag = tagRef.current
    const host = root.current
    if (!canvas || !word || !tag || !host) return

    let renderer: WebGLRenderer | null = null
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, failIfMajorPerformanceCaveat: false })
      if (!renderer.getContext()) {
        renderer.dispose()
        renderer = null
      }
    } catch {
      renderer = null
    }
    const scene = new Scene()
    const camera = new PerspectiveCamera(30, 1, 0.05, 40)
    camera.position.set(0, 0.2, window.innerWidth < 800 ? 8.8 : 6.8)
    const quality = window.innerWidth < 800 ? "draft" : "fine"
    const rig = renderer ? createMarkRig("#fff9f4", quality) : null
    const fitted = rig?.wrapper.scale.x || 1
    if (renderer && rig) {
      renderer.outputColorSpace = SRGBColorSpace
      renderer.toneMapping = ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      renderer.setClearColor(new Color("#07060c"), 1)
      scene.add(rig.wrapper)
    scene.add(new AmbientLight(0xfff4e8, 0.45))
    const key = new DirectionalLight(0xfff2dc, 2.6)
    key.position.set(-2.4, 3.2, 4)
    scene.add(key)
    const rim = new DirectionalLight(0xe14329, 1.5)
    rim.position.set(2.2, 0.4, -2.4)
    scene.add(rim)
    const fill = new DirectionalLight(0xf9a226, 0.45)
    fill.position.set(1.4, -0.6, 2.6)
      scene.add(fill)
    }

    let revealed = false
    let finished = false
    let raf = 0
    let backup = 0
    const started = performance.now()
    const spans = [...word.querySelectorAll<HTMLElement>("[data-letter]")]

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

    const apply = (elapsed: number) => {
      const turn = reduced ? 1 : smooth(elapsed / 1.25)
      const flight = smooth(clamp((elapsed - flightAt) / FLIGHT, 0, 1))
      if (rig) {
        const yaw = (1 - flight) * ((-1.28 + 0.86 * turn) + (reduced ? 0 : Math.sin(elapsed * 1.3) * 0.05 * turn))
        const pitch = (1 - flight) * (0.72 - 0.52 * turn)
        rig.wrapper.rotation.y = yaw
        rig.wrapper.rotation.x = pitch
        rig.wrapper.rotation.z = (1 - flight) * (reduced ? 0 : Math.sin(elapsed * 0.7) * 0.04)
        const settle = 0.62 + 0.38 * turn
        rig.wrapper.scale.setScalar(fitted * (settle * (1 - flight) + flight * 0.18))
        rig.wrapper.position.y = (1 - flight) * 0.42 + flight * 1.7
        rig.wrapper.position.x = flight * (document.documentElement.dir === "rtl" ? 1.15 : -1.15)
        if (!reduced) {
          const beat = Math.sin(elapsed * 1.8) * 0.18 * turn * (1 - flight)
          if (rig.hornL) rig.hornL.rotation.z = beat
          if (rig.hornR) rig.hornR.rotation.z = -beat
        }
      }
      spans.forEach((span, index) => {
        const progress = reduced ? 1 : clamp((elapsed - (WRITE_AT + index * LETTER)) / 0.22, 0, 1)
        span.style.opacity = String(progress * (1 - flight))
        span.style.transform = `translateY(${(1 - progress) * 12}px)`
      })
      const tagProgress = reduced ? 1 : clamp((elapsed - tagAt) / TAG_FADE, 0, 1)
      tag.style.opacity = String(tagProgress * (1 - flight))
      host.style.opacity = flight > 0 ? String(1 - flight) : "1"
      if (!revealed && elapsed >= flightAt) {
        revealed = true
        revealRef.current()
      }
      if (renderer) {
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
      apply(Math.min(elapsed, end))
      if (elapsed >= end) finish()
    }
    const loop = (now: number) => {
      advance(now)
      if (!finished) raf = window.requestAnimationFrame(loop)
    }
    const observer = new ResizeObserver(() => apply((performance.now() - started) / 1000))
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
  }, [end, flightAt, letters.length, reduced, tagAt])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] bg-[#07060c]"
      data-intro="3d"
      role="dialog"
      aria-modal="true"
      aria-label={`${site.name}. ${dict.intro.tagline}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[16vh] flex flex-col items-center px-6 text-center sm:bottom-[18vh]">
        <p ref={wordRef} className="wordmark text-[clamp(1.8rem,6vw,3.4rem)] text-[#fff9f4]" dir="ltr" lang="en">
          {letters.map((letter, index) => (
            <span key={`${letter}-${index}`} data-letter="" className="inline-block" style={{ opacity: 0 }}>
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </p>
        <p ref={tagRef} className="mt-3 text-sm text-[#fff9f4]/75" lang={locale} style={{ opacity: 0 }}>
          {dict.intro.tagline}
        </p>
      </div>
    </div>
  )
}
