import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react"
import { About } from "./components/About"
import { Achievements } from "./components/Achievements"
import { Contact } from "./components/Contact"
import { Footer } from "./components/Footer"
import { Hero } from "./components/Hero"
import { Intro } from "./components/Intro"
import { Methodology } from "./components/Methodology"
import { Navbar } from "./components/Navbar"
import { Projects } from "./components/Projects"
import { Services } from "./components/Services"
import { VersionSwitch } from "./components/VersionSwitch"
import { Why } from "./components/Why"
import { LocaleProvider, useLocale } from "./i18n/locale"
import { PresentationProvider, usePresentation } from "./presentation/mode"

const OperationsBay = lazy(() => import("./studio/OperationsBay"))

export default function App() {
  return (
    <LocaleProvider>
      <PresentationProvider>
        <Page />
      </PresentationProvider>
    </LocaleProvider>
  )
}

function Page() {
  const { dict } = useLocale()
  const { presentation } = usePresentation()
  const [live, setLive] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const reveal = useCallback(() => setLive(true), [])
  const finishIntro = useCallback(() => {
    setLive(true)
    setIntroDone(true)
  }, [])

  useEffect(() => {
    document.body.style.overflow = introDone ? "" : "hidden"
    return () => {
      document.body.style.overflow = ""
    }
  }, [introDone])

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <a className="skip-link" href="#main">
        {dict.skip}
      </a>
      <div data-presentation={presentation} inert={introDone ? undefined : true}>
        {presentation === "3d" ? (
          <BayBoundary>
            <Suspense fallback={<BayFallback />}>
              <OperationsBay markVisible={introDone} sceneReady={introDone} />
            </Suspense>
          </BayBoundary>
        ) : (
          <>
            <Navbar markVisible={introDone} />
            <main id="main">
              <Hero live={live} />
              <About />
              <Services />
              <Projects />
              <Achievements />
              <Methodology />
              <Why />
              <Contact />
            </main>
            <Footer />
          </>
        )}
      </div>
      {!introDone && <Intro onReveal={reveal} onDone={finishIntro} />}
    </>
  )
}

function BayFallback() {
  const { dict } = useLocale()
  return (
    <div className="grid min-h-screen place-items-center gap-4 bg-canvas px-6">
      <p className="font-mono text-sm text-amber">{dict.bay.floor}</p>
      <VersionSwitch />
    </div>
  )
}

class BayBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return <BayFallback />
    return this.props.children
  }
}
