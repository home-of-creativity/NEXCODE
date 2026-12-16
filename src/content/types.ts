export type Locale = "ar" | "en"

export type ServiceItem = {
  id: string
  title: string
  summary: string
}

export type ProjectItem = {
  id: "pos" | "qr" | "shop" | "erp"
  name: string
  kind: string
  summary: string
}

export type StepItem = {
  title: string
  summary: string
}

export type ReasonItem = {
  title: string
  summary: string
}

export type StatItem = {
  value: number
  label: string
}

export type NavItem = {
  id: string
  label: string
}

export type Dictionary = {
  meta: { title: string; description: string; ogLocale: string }
  skip: string
  menuOpen: string
  menuClose: string
  language: string
  themeToLight: string
  themeToDark: string
  ctaStart: string
  ctaExplore: string
  nav: NavItem[]
  hero: { title: string; support: string; description: string }
  about: {
    title: string
    lead: string
    body: string
    visionTitle: string
    vision: string
    missionTitle: string
    mission: string
    imageAlt: string
  }
  services: { title: string; lead: string; hint: string; items: ServiceItem[] }
  projects: { title: string; lead: string; mockLabel: string; items: ProjectItem[] }
  achievements: { title: string; lead: string; stats: StatItem[]; regions: string[] }
  method: { title: string; lead: string; steps: StepItem[] }
  why: { title: string; items: ReasonItem[] }
  contact: {
    title: string
    body: string
    direct: string
    email: string
    phone: string
    whatsapp: string
    location: string
    openMap: string
    name: string
    company: string
    emailField: string
    phoneField: string
    service: string
    servicePlaceholder: string
    message: string
    submit: string
    sending: string
    success: string
    failure: string
    errors: {
      name: string
      company: string
      email: string
      phone: string
      service: string
      message: string
    }
  }
  footer: { blurb: string; navigate: string; contact: string; rights: string }
  intro: { tagline: string }
  presentation: {
    group: string
    flat: string
    spatial: string
    toFlat: string
    toSpatial: string
  }
  bay: {
    floor: string
    status: string
    filesLabel: string
    logTitle: string
    note: string
    log: string[]
    stations: { compile: string; test: string; ship: string }
    sceneLabel: string
    codeCaption: string
    shipped: string
    stage: string
  }
}
