import { usePresentation } from "../presentation/mode"
import type { Presentation } from "../presentation/resolve"
import { useLocale } from "../i18n/locale"

const options: Presentation[] = ["2d", "3d"]

export function VersionSwitch({ className = "" }: { className?: string }) {
  const { dict } = useLocale()
  const { presentation, setPresentation } = usePresentation()

  return (
    <div
      role="group"
      aria-label={dict.presentation.group}
      className={`inline-flex overflow-hidden rounded-full ring-1 ring-paper/25 ${className}`}
    >
      {options.map((id) => {
        const selected = presentation === id
        const label = id === "2d" ? dict.presentation.flat : dict.presentation.spatial
        return (
          <button
            key={id}
            type="button"
            data-version={id}
            aria-pressed={selected}
            aria-label={id === "2d" ? dict.presentation.toFlat : dict.presentation.toSpatial}
            className={`h-10 min-w-11 px-3 text-sm font-semibold ${
              selected ? "bg-paper text-canvas" : "text-paper hover:bg-paper/10"
            }`}
            onClick={() => setPresentation(id)}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
