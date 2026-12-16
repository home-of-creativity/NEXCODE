import { useEffect, useRef } from "react"
import { useGSAP } from "@gsap/react"
import { site } from "../config/site"
import { LogoMark } from "./LogoMark"
import { gsap } from "../lib/gsap"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion"
import { useLocale } from "../i18n/locale"

export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) onDone()
  }, [reduced, onDone])

  if (reduced) return null
  return <IntroStage onReveal={onReveal} onDone={onDone} />
}

function IntroStage({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const { dict, locale } = useLocale()
  const finished = useRef(false)
  const revealRef = useRef(onReveal)
  const doneRef = useRef(onDone)
  const stopRef = useRef<(() => void) | null>(null)
  revealRef.current = onReveal
  doneRef.current = onDone

  function finish() {
    if (finished.current) return
    finished.current = true
    stopRef.current?.()
    doneRef.current()
  }

  useGSAP(() => {
    const node = root.current
    if (!node) return
    const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
    timelineRef.current = timeline
    timeline
      .from(".logo-horn-l", { x: -78, opacity: 0, duration: 0.72 })
      .from(".logo-horn-r", { x: 78, opacity: 0, duration: 0.72 }, "<")
      .from(".logo-spike-l", { y: -42, rotation: -18, opacity: 0, duration: 0.5, transformOrigin: "68% 92%" }, "-=0.42")
      .from(".logo-spike-r", { y: -42, rotation: 18, opacity: 0, duration: 0.5, transformOrigin: "32% 92%" }, "<")
      .from(".logo-body", { scale: 0.5, opacity: 0, duration: 0.62, transformOrigin: "50% 58%" }, "-=0.34")
      .from(".logo-slice-r", { x: 28, opacity: 0, duration: 0.42, transformOrigin: "18% 45%" }, "-=0.28")
      .from(".logo-slice-l", { x: -28, opacity: 0, duration: 0.42, transformOrigin: "82% 45%" }, "<0.06")
      .from(".logo-gold", { y: 34, scaleY: 0.55, opacity: 0, duration: 0.48, transformOrigin: "50% 100%" }, "-=0.26")
      .from(".intro-word", { y: 18, opacity: 0, duration: 0.42 }, "-=0.28")
      .from(".intro-tag", { opacity: 0, duration: 0.35 }, "-=0.18")
      .fromTo(".intro-bar", { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: "power1.inOut" }, "-=0.2")
      .add(() => revealRef.current())
      .to(".intro-copy, .intro-bar-wrap", { opacity: 0, duration: 0.28 })
      .to(".intro-scrim", { opacity: 0, duration: 0.35 }, "<")
      .add(() => {
        const flyer = node.querySelector<HTMLElement>(".intro-flyer")
        if (!flyer) return
        const from = flyer.getBoundingClientRect()
        gsap.set(flyer, {
          position: "fixed",
          left: from.left,
          top: from.top,
          width: from.width,
          height: from.height,
          margin: 0,
          zIndex: 90,
        })
      })
      .to(".intro-flyer", {
        left: () => document.querySelector("[data-nav-mark]")?.getBoundingClientRect().left ?? 0,
        top: () => document.querySelector("[data-nav-mark]")?.getBoundingClientRect().top ?? 0,
        width: () => document.querySelector("[data-nav-mark]")?.getBoundingClientRect().width ?? 40,
        height: () => document.querySelector("[data-nav-mark]")?.getBoundingClientRect().height ?? 40,
        duration: 0.9,
        ease: "power3.inOut",
      })
      .add(finish)

    // Wall-clock advance, so a stalled animation frame cannot leave the overlay up.
    // The duration is the timeline's own length; nothing in the sequence is shortened.
    const started = performance.now()
    let raf = 0
    let backup = 0
    const measured = timeline.duration()
    const end = Number.isFinite(measured) && measured > 0 ? measured : 4.5
    const advance = () => {
      if (finished.current) return
      const elapsed = (performance.now() - started) / 1000
      try {
        const at = Math.min(elapsed, end)
        if (timeline.time() < at) timeline.time(at)
      } catch {
        // Seeking can fail if the ticker never starts. The clock below still closes the intro.
      }
      if (elapsed >= end) finish()
    }
    const loop = () => {
      advance()
      if (!finished.current) raf = window.requestAnimationFrame(loop)
    }
    const stop = () => {
      window.cancelAnimationFrame(raf)
      window.clearInterval(backup)
    }
    stopRef.current = stop
    raf = window.requestAnimationFrame(loop)
    backup = window.setInterval(advance, 100)
    return () => {
      stop()
      timeline.kill()
    }
  }, { scope: root })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      timelineRef.current?.kill()
      finish()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${site.name}. ${dict.intro.tagline}`}
    >
      <div className="intro-scrim absolute inset-0 bg-canvas" />
      <div className="relative flex flex-col items-center">
        <div className="intro-flyer w-40 sm:w-52">
          <LogoMark className="h-auto w-full" motion="still" />
        </div>
        <div className="intro-copy text-center">
          <div className="intro-word wordmark mt-6 text-2xl text-paper sm:text-3xl">{site.name}</div>
          <p className="intro-tag mt-2 text-sm text-muted" lang={locale}>
            {dict.intro.tagline}
          </p>
        </div>
      </div>
      <div className="intro-bar-wrap absolute inset-x-0 bottom-0 h-1 bg-paper/10" aria-hidden="true">
        <div className="intro-bar h-full origin-left" style={{ background: "linear-gradient(120deg,#E14329,#F26E2B 55%,#F9A226)" }} />
      </div>
    </div>
  )
}
