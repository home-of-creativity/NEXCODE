import { ListChecks, Moon, Rocket, Sun, TerminalSquare } from "lucide-react"
import { useEffect, useState } from "react"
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
import { LogoRig } from "./LogoRig"

const samples = [
  {
    file: "release.ts",
    code: `export async function release(brief: Spec) {
  const model = analyze(brief)
  const artifact = await compile(model)
  await verify(artifact)
  return ship(artifact)
}`,
  },
  {
    file: "pipeline.ts",
    code: `const stages = [
  "explore",
  "design",
  "execute",
  "train",
  "support",
] as const

export function run(stage: (typeof stages)[number]) {
  return build(stage)
}`,
  },
] as const

const stationIcons = [TerminalSquare, ListChecks, Rocket] as const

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
  const phase = useBuildPhase(3)
  const files = [
    { id: "top", file: "hero.ts", label: dict.nav[0].label },
    { id: "about", file: "about.ts", label: dict.nav[1].label },
    { id: "services", file: "services/", label: dict.nav[2].label },
    { id: "work", file: "work/", label: dict.nav[3].label },
    { id: "achievements", file: "record.ts", label: dict.achievements.title },
    { id: "method", file: "pipeline.ts", label: dict.nav[4].label },
    { id: "why", file: "why.ts", label: dict.why.title },
    { id: "contact", file: "contact.ts", label: dict.nav[5].label },
  ]
  const stations = [dict.bay.stations.compile, dict.bay.stations.test, dict.bay.stations.ship]

  useEffect(() => {
    const ids = ["top", "about", "services", "work", "achievements", "method", "why", "contact"]
    const onScroll = () => {
      const marker = window.innerHeight * 0.28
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

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark"
    writeTheme(next)
    setTheme(next)
  }

  return (
    <div className="bay min-h-screen">
      <header className="sticky top-0 z-[60] border-b border-paper/15 bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-[1240px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:px-8">
          <a href="#top" className="shrink-0 rounded-full" aria-label={site.name}>
            <BrandLockup navMark hiddenMark={!markVisible} textClass="text-base sm:text-lg" />
          </a>
          <div className="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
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
            <div className="hidden lg:block">
              <Button href="#contact" size="sm">{dict.ctaStart}</Button>
            </div>
          </div>
        </div>
        <nav aria-label={dict.bay.filesLabel} className="mx-auto flex w-full min-w-0 max-w-[1240px] gap-2 overflow-x-auto px-4 pb-3 sm:px-6 md:flex-wrap md:overflow-visible lg:px-8">
          {files.map((file) => (
            <a
              key={file.id}
              href={`#${file.id}`}
              aria-current={active === file.id ? "true" : undefined}
              title={file.label}
              className={`inline-flex shrink-0 items-center gap-2 border px-3 py-2 text-sm ${
                active === file.id ? "border-amber bg-surface text-paper" : "border-paper/15 text-muted hover:text-paper"
              }`}
            >
              <span className="font-mono text-[11px] text-amber" dir="ltr">{file.file}</span>
              <span>{file.label}</span>
            </a>
          ))}
        </nav>
      </header>

      <main id="main">
        <section id="top" className="scroll-mt-36 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-[1240px] items-stretch gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(18rem,0.88fr)]">
            <div className="bay-monitor flex min-h-[460px] flex-col border border-white/15 bg-[#100c16] lg:min-h-[620px]">
              <div className="relative min-h-0 flex-1" role="img" aria-label={dict.bay.sceneLabel}>
                {sceneReady ? <LogoRig dir={dir} /> : (
                  <div className="grid h-full place-items-center">
                    <span className="font-mono text-xs text-[#f9a226]">{dict.bay.floor}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-white/10 px-3 py-3">
                <div className="bay-rail mb-3" aria-hidden="true"><span /></div>
                <ol className="grid grid-cols-3 gap-2">
                  {stations.map((label, index) => {
                    const Icon = stationIcons[index]
                    const current = phase === index
                    return (
                      <li
                        key={label}
                        aria-current={current ? "step" : undefined}
                        className={`border px-2 py-2 ${current ? "border-[#f9a226] bg-white/5" : "border-white/10"}`}
                      >
                        <Icon aria-hidden="true" className="size-4 text-[#f9a226]" />
                        <span className="mt-2 block font-mono text-[11px] text-[#f9a226]" dir="ltr">0{index + 1}</span>
                        <span className="mt-1 block text-sm leading-5 text-[#fff9f4]">{label}</span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </div>

            <div className="flex flex-col justify-center border border-paper/15 bg-surface/80 p-5 sm:p-7">
              <p className="font-mono text-xs text-amber">{dict.bay.floor}</p>
              <p className="mt-2 font-mono text-xs text-muted" dir="ltr">{dict.bay.status}</p>
              <p className="wordmark mt-5 text-sm text-amber" lang="en" dir="ltr">{dict.hero.support}</p>
              <h1 className="mt-3 text-balance text-[clamp(1.7rem,3vw,2.7rem)] font-semibold leading-tight text-paper">
                {dict.hero.title}
              </h1>
              <p className="mt-4 text-base leading-7 text-muted">{dict.hero.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button href="#contact">{dict.ctaStart}</Button>
                <Button href="#services" variant="ghost">{dict.ctaExplore}</Button>
              </div>
              <div className="mt-6 border border-paper/15 bg-canvas p-4">
                <p className="font-mono text-xs text-amber">{dict.bay.logTitle}</p>
                <p className="mt-3 font-mono text-sm text-muted" dir="ltr">$ premium-x release</p>
                <ol className="mt-2 space-y-1 font-mono text-sm text-paper">
                  {dict.bay.log.map((line, index) => (
                    <li key={line} dir="auto">{String(index + 1).padStart(2, "0")} {line}</li>
                  ))}
                </ol>
                <p className="mt-3 text-sm leading-6 text-muted">{dict.bay.note}</p>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-4 grid w-full min-w-0 max-w-[1240px] gap-4 lg:grid-cols-2">
            {samples.map((sample) => (
              <article key={sample.file} className="min-w-0 overflow-hidden border border-white/15 bg-[#100c16] p-4 text-[#fff9f4]">
                <header className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#f9a226]">
                  <span dir="ltr">{sample.file}</span>
                  <span>{dict.bay.codeCaption}</span>
                </header>
                <pre className="mt-3 max-w-full overflow-x-auto font-mono text-[13px] leading-6" dir="ltr" tabIndex={0}>
                  <code>{sample.code}</code>
                </pre>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-[1240px] gap-6 border border-paper/15 bg-surface/75 p-5 sm:p-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(16rem,0.9fr)]">
            <div>
              <p className="font-mono text-xs text-amber" dir="ltr">about.ts</p>
              <h2 className="section-title mt-3 text-paper">{dict.about.title}</h2>
              <p className="mt-4 text-lg leading-8 text-paper">{dict.about.lead}</p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{dict.about.body}</p>
            </div>
            <figure className="border border-paper/15 bg-canvas">
              <img src={images.about} alt={dict.about.imageAlt} width={1585} height={992} className="aspect-[16/10] w-full object-cover" loading="lazy" decoding="async" />
            </figure>
            <article className="border border-paper/15 p-5">
              <p className="font-mono text-xs text-amber" dir="ltr">01</p>
              <h3 className="mt-2 text-2xl text-paper">{dict.about.visionTitle}</h3>
              <p className="mt-3 leading-7 text-muted">{dict.about.vision}</p>
            </article>
            <article className="border border-paper/15 p-5">
              <p className="font-mono text-xs text-amber" dir="ltr">02</p>
              <h3 className="mt-2 text-2xl text-paper">{dict.about.missionTitle}</h3>
              <p className="mt-3 leading-7 text-muted">{dict.about.mission}</p>
            </article>
          </div>
        </section>

        <ServicesBay />
        <ProjectsBay />
        <AchievementsBay />
        <MethodBay />
        <WhyBay />
        <Contact variant="bay" />
      </main>
      <BayFooter />
    </div>
  )
}

function useBuildPhase(count: number) {
  const reduced = usePrefersReducedMotion()
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setPhase((current) => (current + 1) % count), 1600)
    return () => window.clearInterval(id)
  }, [reduced, count])
  return reduced ? -1 : phase
}

function ServicesBay() {
  const { dict } = useLocale()
  const [pinned, setPinned] = useState<string | null>(null)
  return (
    <section id="services" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-mono text-xs text-amber" dir="ltr">services/</p>
        <h2 className="section-title mt-3 text-paper">{dict.services.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.services.lead}</p>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {dict.services.items.map((item) => {
            const open = pinned === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={open}
                  className={`w-full border p-4 text-start ${open ? "border-amber bg-surface" : "border-paper/15 bg-surface/70"}`}
                  onClick={() => setPinned((current) => (current === item.id ? null : item.id))}
                >
                  <span className="font-mono text-xs text-amber" dir="ltr">{item.id}.module</span>
                  <span className="mt-2 block text-lg text-paper">{item.title}</span>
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

function ProjectsBay() {
  const { dict } = useLocale()
  return (
    <section id="work" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-mono text-xs text-amber" dir="ltr">work/</p>
        <h2 className="section-title mt-3 text-paper">{dict.projects.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.projects.lead}</p>
        <div className="mt-6 grid gap-4">
          {dict.projects.items.map((project, index) => (
            <article key={project.id} className="grid items-center gap-4 border border-paper/15 bg-surface/70 p-4 lg:grid-cols-2 lg:p-5">
              <figure className="border border-paper/15 bg-canvas">
                <img
                  src={images.projects[project.id]}
                  alt={project.name}
                  width={1200}
                  height={750}
                  className="aspect-[16/10] w-full object-contain"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="border-t border-paper/10 px-3 py-2 font-mono text-xs text-muted">{dict.projects.mockLabel}</figcaption>
              </figure>
              <div className={index % 2 === 1 ? "lg:order-first" : undefined}>
                <p className="font-mono text-xs text-amber" dir="ltr">{dict.bay.shipped} {String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-2xl text-paper" lang="en" dir="ltr">{project.name}</h3>
                <p className="mt-2 text-amber">{project.kind}</p>
                <p className="mt-3 leading-7 text-muted">{project.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function AchievementsBay() {
  const { dict } = useLocale()
  return (
    <section id="achievements" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px] border border-paper/15 bg-surface/70 p-5 sm:p-7">
        <p className="font-mono text-xs text-amber" dir="ltr">record.ts</p>
        <h2 className="section-title mt-3 text-paper">{dict.achievements.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.achievements.lead}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {dict.achievements.stats.map((stat) => (
            <article key={stat.label} className="border border-paper/15 p-4">
              <p className="font-mono text-5xl text-amber" dir="ltr">{stat.value}+</p>
              <p className="mt-3 leading-7 text-muted">{stat.label}</p>
            </article>
          ))}
        </div>
        <ul className="mt-6 flex flex-wrap gap-2">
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
    <section id="method" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-mono text-xs text-amber" dir="ltr">pipeline.ts</p>
        <h2 className="section-title mt-3 text-paper">{dict.method.title}</h2>
        <p className="mt-4 max-w-2xl leading-8 text-muted">{dict.method.lead}</p>
        <div className="bay-rail mt-8" aria-hidden="true"><span /></div>
        <ol className="mt-4 grid gap-3 md:grid-cols-5">
          {dict.method.steps.map((step, index) => (
            <li key={step.title} className="border border-paper/15 bg-surface/75 p-4">
              <p className="font-mono text-xs text-amber" dir="ltr">{dict.bay.stage} {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-base font-semibold leading-snug text-paper">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function WhyBay() {
  const { dict } = useLocale()
  return (
    <section id="why" className="scroll-mt-36 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-mono text-xs text-amber" dir="ltr">why.ts</p>
        <h2 className="section-title mt-3 text-paper">{dict.why.title}</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {dict.why.items.map((item, index) => (
            <article key={item.title} className="border border-paper/15 bg-surface/70 p-5">
              <p className="font-mono text-xs text-amber" dir="ltr">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-xl text-paper">{item.title}</h3>
              <p className="mt-2 leading-7 text-muted">{item.summary}</p>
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
    <footer className="border-t border-paper/15 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1240px] gap-8 md:grid-cols-[1.3fr_0.7fr_0.9fr]">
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
      <p className="mx-auto mt-10 max-w-[1240px] text-sm text-muted">{dict.footer.rights}</p>
    </footer>
  )
}
