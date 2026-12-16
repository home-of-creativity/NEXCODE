import { Menu, Moon, Sun, X } from "lucide-react"
import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react"
import { images } from "../config/images"
import { site } from "../config/site"
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion"
import { useLocale } from "../i18n/locale"
import { readTheme, writeTheme } from "../lib/theme"
import { BrandLockup } from "../components/Brand"
import { Button } from "../components/Button"
import { Contact } from "../components/Contact"
import { FootprintMap } from "../components/FootprintMap"
import { SocialLinks } from "../components/SocialLinks"
import { VersionSwitch } from "../components/VersionSwitch"

const MarkCanvas = lazy(() => import("./LogoRig").then((module) => ({ default: module.LogoRig })))

const releaseSketch = `export async function release(brief: Spec) {
  const model = analyze(brief)
  const artifact = await compile(model)
  await verify(artifact)
  return ship(artifact)
}`

const pipelineSketch = `const stages = [
  "explore",
  "design",
  "execute",
  "train",
  "support",
] as const`

export default function OperationsBay({
  markVisible,
  sceneReady,
}: {
  markVisible: boolean
  sceneReady: boolean
}) {
  const { dict, locale, setLocale, dir } = useLocale()
  const [theme, setTheme] = useState<"light" | "dark">(readTheme)
  const [active, setActive] = useState("top")
  const [menu, setMenu] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  const phase = useBuildPhase(3)
  const links = [
    dict.nav[0],
    dict.nav[1],
    dict.nav[2],
    dict.nav[3],
    { id: "achievements", label: dict.achievements.title },
    dict.nav[4],
    { id: "why", label: dict.why.title },
    dict.nav[5],
  ]
  const stations = [dict.bay.stations.compile, dict.bay.stations.test, dict.bay.stations.ship]

  useEffect(() => {
    const ids = ["top", "about", "services", "work", "achievements", "method", "why", "contact"]
    const onScroll = () => {
      const marker = window.innerHeight * 0.32
      let current = ids[0]
      for (const id of ids) {
        const element = document.getElementById(id)
        if (!element) continue
        if (element.getBoundingClientRect().top <= marker) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menu) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
    }
  }, [menu])

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark"
    writeTheme(next)
    setTheme(next)
  }

  function closeMenu() {
    setMenu(false)
    openRef.current?.focus()
  }

  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") closeMenu()
  }

  return (
    <div className="bay min-h-screen">
      <header className="sticky top-0 z-[60] border-b border-paper/10 bg-canvas/88 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-[1280px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
          <a href="#top" className="shrink-0 rounded-full" aria-label={site.name}>
            <BrandLockup navMark hiddenMark={!markVisible} textClass="text-base sm:text-lg" />
          </a>
          <nav className="hidden min-w-0 items-center gap-4 xl:flex" aria-label={dict.bay.filesLabel}>
            {dict.nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active === item.id ? "true" : undefined}
                className={`whitespace-nowrap text-sm ${active === item.id ? "text-paper" : "text-muted hover:text-paper"}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <VersionSwitch />
            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-paper ring-1 ring-paper/20"
              aria-label={theme === "dark" ? dict.themeToLight : dict.themeToDark}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
            </button>
            <button
              type="button"
              className="inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm text-paper ring-1 ring-paper/20"
              aria-label={dict.language}
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
            >
              {locale === "ar" ? "EN" : "ع"}
            </button>
            <button
              ref={openRef}
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-full text-paper ring-1 ring-paper/20 xl:hidden"
              aria-label={dict.menuOpen}
              aria-expanded={menu}
              onClick={() => setMenu(true)}
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.menuOpen}
          className="fixed inset-0 z-[75] overflow-y-auto bg-canvas px-5 pb-10 pt-5 xl:hidden"
          onKeyDown={onMenuKey}
        >
          <div className="flex items-center justify-between">
            <BrandLockup textClass="text-base" />
            <button
              ref={closeRef}
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-full text-paper ring-1 ring-paper/20"
              aria-label={dict.menuClose}
              onClick={closeMenu}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <nav className="mt-8 flex flex-col" aria-label={dict.bay.filesLabel}>
            {links.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="border-b border-paper/10 py-3 text-2xl text-paper" onClick={closeMenu}>
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-6 flex flex-wrap gap-3">
            <VersionSwitch />
            <button type="button" className="btn btn-ghost" aria-label={dict.language} onClick={() => setLocale(locale === "ar" ? "en" : "ar")}>
              {locale === "ar" ? "EN" : "ع"}
            </button>
          </div>
        </div>
      )}

      <main id="main">
        <section id="top" className="studio-stage scroll-mt-24">
          <div className="mx-auto grid max-w-[1280px] items-center gap-6 px-5 pb-10 pt-4 sm:px-8 lg:min-h-[100svh] lg:grid-cols-2 lg:gap-10 lg:px-12 lg:pb-16 lg:pt-24">
          <div className="relative order-1 h-[54svh] min-h-[300px] lg:order-2 lg:h-[min(74svh,720px)]" role="img" aria-label={dict.bay.sceneLabel}>
            {sceneReady ? (
              <Suspense fallback={null}>
                <MarkCanvas dir={dir} />
              </Suspense>
            ) : null}
          </div>
          <div className="relative z-10 order-2 flex flex-col gap-6 lg:order-1">
            <div className="max-w-xl">
              <p className="text-sm text-[#f9a226]">{dict.bay.floor}</p>
              <p className="mt-2 text-xs tracking-wide text-[#fff9f4]/70">{dict.bay.status}</p>
              <p className="wordmark mt-5 text-sm text-[#f9a226]" lang="en" dir="ltr">{dict.hero.support}</p>
              <h1 className="mt-3 text-balance text-[clamp(1.85rem,3.4vw,3.6rem)] font-semibold leading-[1.15] text-[#fff9f4]">
                {dict.hero.title}
              </h1>
              <p className="mt-5 max-w-[42ch] text-base leading-7 text-[#fff9f4]/78">{dict.hero.description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="#contact">{dict.ctaStart}</Button>
                <Button href="#services" variant="ghost">{dict.ctaExplore}</Button>
              </div>
            </div>
            <ol className="grid max-w-xl grid-cols-3 gap-2 sm:max-w-lg" aria-label={dict.bay.logTitle}>
              {stations.map((label, index) => {
                const current = phase === index
                return (
                  <li
                    key={label}
                    aria-current={current ? "step" : undefined}
                    className={`border px-3 py-3 ${current ? "border-[#f9a226]/80 bg-white/10" : "border-white/15 bg-black/25"}`}
                  >
                    <span className="font-mono text-[11px] text-[#f9a226]" dir="ltr">0{index + 1}</span>
                    <span className="mt-1 block text-sm text-[#fff9f4]">{label}</span>
                  </li>
                )
              })}
            </ol>
          </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(16rem,0.85fr)]">
            <div>
              <h2 className="section-title text-paper">{dict.about.title}</h2>
              <p className="mt-5 text-lg leading-8 text-paper">{dict.about.lead}</p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{dict.about.body}</p>
            </div>
            <figure className="studio-print overflow-hidden border border-paper/15 bg-canvas shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
              <img src={images.about} alt={dict.about.imageAlt} width={1585} height={992} className="aspect-[16/10] w-full object-cover" loading="lazy" decoding="async" />
            </figure>
          </div>
          <div className="mx-auto mt-12 grid max-w-[1180px] gap-6 md:grid-cols-2">
            <article className="border-s-2 border-amber ps-5">
              <h3 className="text-2xl text-paper">{dict.about.visionTitle}</h3>
              <p className="mt-3 leading-7 text-muted">{dict.about.vision}</p>
            </article>
            <article className="border-s-2 border-orange ps-5">
              <h3 className="text-2xl text-paper">{dict.about.missionTitle}</h3>
              <p className="mt-3 leading-7 text-muted">{dict.about.mission}</p>
            </article>
          </div>
        </section>

        <ServicesBay />
        <ProjectsBay dir={dir} />
        <AchievementsBay />
        <MethodBay />
        <SpecBay />
        <WhyBay />
        <Contact variant="bay" />
      </main>
      <BayFooter />
    </div>
  )
}

function useBuildPhase(count: number) {
  const reduced = usePrefersReducedMotion()
  const [phase, setPhase] = useState(-1)
  useEffect(() => {
    if (reduced) return
    setPhase(0)
    const id = window.setInterval(() => setPhase((current) => (current + 1) % count), 1800)
    return () => window.clearInterval(id)
  }, [reduced, count])
  return phase
}

function ServicesBay() {
  const { dict } = useLocale()
  const [pinned, setPinned] = useState<string | null>(dict.services.items[0]?.id ?? null)
  return (
    <section id="services" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="section-title text-paper">{dict.services.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.services.lead}</p>
        <ul className="studio-stack mt-10 grid gap-3">
          {dict.services.items.map((item, index) => {
            const open = pinned === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={open}
                  className={`studio-plate w-full border p-5 text-start sm:p-6 ${open ? "border-amber bg-surface" : "border-paper/12 bg-surface/50"}`}
                  onClick={() => setPinned(item.id)}
                >
                  <span className="font-mono text-xs text-amber" dir="ltr">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mt-2 block text-xl text-paper">{item.title}</span>
                  <span className="mt-2 block text-sm leading-7 text-muted">{item.summary}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function ProjectsBay({ dir }: { dir: "rtl" | "ltr" }) {
  const { dict } = useLocale()
  const sign = dir === "rtl" ? -1 : 1
  return (
    <section id="work" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="section-title text-paper">{dict.projects.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.projects.lead}</p>
        <div className="mt-12 grid gap-16">
          {dict.projects.items.map((project, index) => {
            const tilt = (index % 2 === 0 ? -1 : 1) * sign * 8
            return (
              <article key={project.id} className="grid items-center gap-8 lg:grid-cols-2">
                <figure
                  className="studio-print overflow-hidden border border-paper/15 bg-canvas shadow-[0_30px_70px_rgba(0,0,0,0.25)]"
                  style={{ transform: `perspective(1100px) rotateY(${tilt}deg)` }}
                >
                  <img
                    src={images.projects[project.id]}
                    alt={project.name}
                    width={1200}
                    height={750}
                    className="aspect-[16/10] w-full object-contain"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="border-t border-paper/10 px-3 py-2 text-xs text-muted">{dict.projects.mockLabel}</figcaption>
                </figure>
                <div className={index % 2 === 1 ? "lg:order-first" : undefined}>
                  <p className="text-sm text-amber">{dict.bay.shipped} {String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 text-3xl text-paper" lang="en" dir="ltr">{project.name}</h3>
                  <p className="mt-2 text-amber">{project.kind}</p>
                  <p className="mt-4 max-w-xl leading-8 text-muted">{project.summary}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function AchievementsBay() {
  const { dict } = useLocale()
  return (
    <section id="achievements" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="section-title text-paper">{dict.achievements.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.achievements.lead}</p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {dict.achievements.stats.map((stat) => (
            <article key={stat.label}>
              <p className="font-mono text-6xl text-amber" dir="ltr">{stat.value}+</p>
              <p className="mt-3 max-w-xs leading-7 text-muted">{stat.label}</p>
            </article>
          ))}
        </div>
        <ul className="mt-8 flex flex-wrap gap-2">
          {dict.achievements.regions.map((region) => (
            <li key={region} className="border border-paper/15 px-3 py-2 text-sm text-paper">{region}</li>
          ))}
        </ul>
        <FootprintMap labels={dict.achievements.regions} />
      </div>
    </section>
  )
}

function MethodBay() {
  const { dict } = useLocale()
  return (
    <section id="method" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="section-title text-paper">{dict.method.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.method.lead}</p>
        <ol className="studio-stair mt-12 grid gap-4 md:grid-cols-5">
          {dict.method.steps.map((step, index) => (
            <li key={step.title} className="studio-step border border-paper/15 bg-surface/80 p-4" style={{ ["--step" as string]: index }}>
              <p className="font-mono text-xs text-amber" dir="ltr">{dict.bay.stage} {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-base font-semibold leading-snug text-paper">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function SpecBay() {
  const { dict } = useLocale()
  return (
    <section className="px-5 pb-8 sm:px-8 lg:px-12" aria-label={dict.bay.codeCaption}>
      <div className="mx-auto grid max-w-[1180px] gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="border border-paper/15 bg-surface/70 p-6">
          <h2 className="text-xl text-paper">{dict.bay.logTitle}</h2>
          <p className="mt-3 text-sm leading-7 text-muted">{dict.bay.note}</p>
          <ol className="mt-5 space-y-2 text-sm text-paper">
            {dict.bay.log.map((line, index) => (
              <li key={line} className="flex gap-3">
                <span className="font-mono text-amber" dir="ltr">0{index + 1}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid min-w-0 gap-4">
          <pre className="min-w-0 overflow-x-auto border border-white/10 bg-[#100c16] p-5 font-mono text-[13px] leading-6 text-[#fff9f4]" dir="ltr" tabIndex={0}>
            <code>{releaseSketch}</code>
          </pre>
          <pre className="min-w-0 overflow-x-auto border border-white/10 bg-[#100c16] p-5 font-mono text-[13px] leading-6 text-[#fff9f4]" dir="ltr" tabIndex={0}>
            <code>{pipelineSketch}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

function WhyBay() {
  const { dict } = useLocale()
  return (
    <section id="why" className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <h2 className="section-title text-paper">{dict.why.title}</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {dict.why.items.map((item, index) => (
            <article key={item.title} className="border-t border-paper/15 pt-5">
              <p className="font-mono text-xs text-amber" dir="ltr">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-2xl text-paper">{item.title}</h3>
              <p className="mt-3 leading-8 text-muted">{item.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function BayFooter() {
  const { dict, locale } = useLocale()
  return (
    <footer className="border-t border-paper/15 px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto grid max-w-[1180px] gap-8 md:grid-cols-[1.3fr_0.7fr_0.9fr]">
        <div>
          <BrandLockup />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">{dict.footer.blurb}</p>
        </div>
        <div>
          <h2 className="text-sm text-paper">{dict.footer.navigate}</h2>
          <ul className="mt-4 space-y-2">
            {dict.nav.map((item) => (
              <li key={item.id}>
                <a className="text-sm text-muted hover:text-paper" href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm text-paper">{dict.footer.contact}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a className="break-all text-muted hover:text-paper" href={`mailto:${site.email}`}>{site.email}</a></li>
            {site.phones.map((item) => (
              <li key={item.tel}>
                <a className="text-muted hover:text-paper" href={`tel:${item.tel}`}><span dir="ltr">{item.display}</span></a>
              </li>
            ))}
            <li>
              <a className="text-muted hover:text-paper" href={site.map.url} target="_blank" rel="noreferrer">{site.location[locale]}</a>
            </li>
          </ul>
          <SocialLinks className="mt-5" />
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-[1180px] text-sm text-muted">{dict.footer.rights}</p>
    </footer>
  )
}
