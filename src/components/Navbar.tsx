import { Menu, Moon, Sun, X } from "lucide-react"
import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { site } from "../config/site"
import { writeTheme } from "../lib/theme"
import { BrandLockup } from "./Brand"
import { Button } from "./Button"
import { VersionSwitch } from "./VersionSwitch"
import { useLocale } from "../i18n/locale"

const sectionIds = ["top", "about", "services", "work", "method", "contact"]

export function Navbar({ markVisible = true }: { markVisible?: boolean }) {
  const { dict, locale, setLocale } = useLocale()
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.dataset.theme === "light" ? "light" : "dark",
  )
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("top")
  const closeRef = useRef<HTMLButtonElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      const marker = window.innerHeight * 0.3
      let current = sectionIds[0]
      for (const id of sectionIds) {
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
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  function closeMenu() {
    setOpen(false)
    openRef.current?.focus()
  }

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault()
      closeMenu()
      return
    }
    if (event.key !== "Tab" || !dialogRef.current) return
    const items = dialogRef.current.querySelectorAll<HTMLElement>("a, button")
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-[60] border-b transition-colors ${
        scrolled || open ? "border-paper/10 bg-canvas/80 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex min-h-16 max-w-[1240px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:min-h-[4.5rem] lg:flex-nowrap lg:gap-4 lg:px-8">
        <a href="#top" className="shrink-0 rounded-full" aria-label={site.name}>
          <BrandLockup navMark hiddenMark={!markVisible} textClass="text-base sm:text-lg" />
        </a>
        <nav className="hidden min-w-0 items-center gap-3 lg:flex xl:gap-5" aria-label={site.name}>
          {dict.nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
              className={`relative whitespace-nowrap pb-1 text-[0.8125rem] xl:text-sm ${active === item.id ? "text-paper" : "text-muted hover:text-paper"}`}
            >
              {item.label}
              {active === item.id && (
                <span className="absolute inset-x-0 -bottom-0.5 h-px bg-gradient-to-r from-red via-orange to-amber" />
              )}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <VersionSwitch />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-full text-paper ring-1 ring-paper/20"
            aria-label={theme === "dark" ? dict.themeToLight : dict.themeToDark}
            onClick={() => {
              const next = theme === "dark" ? "light" : "dark"
              writeTheme(next)
              setTheme(next)
            }}
          >
            {theme === "dark" ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
          </button>
          <button
            type="button"
            className="hidden h-10 min-w-10 rounded-full px-3 text-sm text-paper ring-1 ring-paper/20 lg:inline-flex lg:items-center lg:justify-center"
            aria-label={dict.language}
            onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
          >
            {locale === "ar" ? "EN" : "ع"}
          </button>
          <div className="hidden lg:block">
            <Button href="#contact" size="sm">{dict.ctaStart}</Button>
          </div>
          <button
            ref={openRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-paper ring-1 ring-paper/20 lg:hidden"
            aria-label={dict.menuOpen}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={dict.menuOpen}
          className="fixed inset-0 z-[70] bg-canvas px-5 pt-5 lg:hidden"
          onKeyDown={onDialogKeyDown}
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
          <nav className="mt-10 flex flex-col gap-2">
            {dict.nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="border-b border-paper/10 py-3 text-2xl text-paper"
                onClick={closeMenu}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <VersionSwitch />
            <button
              type="button"
              className="btn btn-ghost"
              aria-label={theme === "dark" ? dict.themeToLight : dict.themeToDark}
              onClick={() => {
                const next = theme === "dark" ? "light" : "dark"
                writeTheme(next)
                setTheme(next)
              }}
            >
              {theme === "dark" ? dict.themeToLight : dict.themeToDark}
            </button>
            <a className="btn btn-primary" href="#contact" onClick={closeMenu}>
              {dict.ctaStart}
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              aria-label={dict.language}
              onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
            >
              {locale === "ar" ? "EN" : "ع"}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
