export type PathCommand =
  | { op: "M"; x: number; y: number }
  | { op: "L"; x: number; y: number }
  | { op: "C"; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { op: "Z" }

const TOKEN = /[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?/g

export function parseSvgPath(d: string): PathCommand[] {
  const tokens = d.match(TOKEN)
  if (!tokens) return []
  const commands: PathCommand[] = []
  let index = 0
  let command = ""
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0
  let prevX2 = 0
  let prevY2 = 0
  let prevCurve = false

  const read = () => Number(tokens[index++])

  while (index < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[index])) command = tokens[index++]
    if (!command) break
    const relative = command === command.toLowerCase()
    const kind = command.toLowerCase()
    const originX = relative ? x : 0
    const originY = relative ? y : 0

    if (kind === "z") {
      commands.push({ op: "Z" })
      x = startX
      y = startY
      prevCurve = false
      continue
    }

    if (kind === "m") {
      x = originX + read()
      y = originY + read()
      startX = x
      startY = y
      commands.push({ op: "M", x, y })
      command = relative ? "l" : "L"
      prevCurve = false
      continue
    }

    if (kind === "l") {
      x = originX + read()
      y = originY + read()
      commands.push({ op: "L", x, y })
      prevCurve = false
      continue
    }

    if (kind === "h") {
      x = originX + read()
      commands.push({ op: "L", x, y })
      prevCurve = false
      continue
    }

    if (kind === "v") {
      y = originY + read()
      commands.push({ op: "L", x, y })
      prevCurve = false
      continue
    }

    if (kind === "c") {
      const x1 = originX + read()
      const y1 = originY + read()
      const x2 = originX + read()
      const y2 = originY + read()
      x = originX + read()
      y = originY + read()
      commands.push({ op: "C", x1, y1, x2, y2, x, y })
      prevX2 = x2
      prevY2 = y2
      prevCurve = true
      continue
    }

    if (kind === "s") {
      const x1 = prevCurve ? 2 * x - prevX2 : x
      const y1 = prevCurve ? 2 * y - prevY2 : y
      const x2 = originX + read()
      const y2 = originY + read()
      x = originX + read()
      y = originY + read()
      commands.push({ op: "C", x1, y1, x2, y2, x, y })
      prevX2 = x2
      prevY2 = y2
      prevCurve = true
      continue
    }

    if (index < tokens.length && !/[a-zA-Z]/.test(tokens[index])) index += 1
    else break
  }

  return commands
}

export function pathBounds(commands: PathCommand[]) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const take = (px: number, py: number) => {
    minX = Math.min(minX, px)
    minY = Math.min(minY, py)
    maxX = Math.max(maxX, px)
    maxY = Math.max(maxY, py)
  }
  for (const command of commands) {
    if (command.op === "Z") continue
    if (command.op === "C") {
      take(command.x1, command.y1)
      take(command.x2, command.y2)
      take(command.x, command.y)
    } else take(command.x, command.y)
  }
  return { minX, minY, maxX, maxY }
}
