import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createServer } from "vite"

const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
assert.match(app, /<Intro /)
const intro = readFileSync(new URL("../src/components/Intro.tsx", import.meta.url), "utf8")
assert.match(intro, /logo-horn-l/)
assert.match(intro, /duration: 0\.72/)
assert.match(intro, /duration: 0\.9/)
assert.match(intro, /IntroStage/)
assert.match(app, /<Hero /)
assert.match(app, /<Navbar /)
assert.match(app, /presentation === "3d"/)
assert.match(app, /Intro3D/)
assert.match(app, /presentation !== "3d" && <Intro/)
assert.match(app, /OperationsBay/)

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
})

try {
  const shape = await server.ssrLoadModule("/src/studio/svgShape.ts")
  const paths = await server.ssrLoadModule("/src/studio/markPaths.ts")
  const geometry = await server.ssrLoadModule("/src/studio/markGeometry.ts")
  const resolve = await server.ssrLoadModule("/src/presentation/resolve.ts")
  const en = (await server.ssrLoadModule("/src/content/en.ts")).en
  const ar = (await server.ssrLoadModule("/src/content/ar.ts")).ar

  assert.equal(resolve.resolvePresentation("", null), "2d")
  assert.equal(resolve.resolvePresentation("", "3d"), "3d")
  assert.equal(resolve.resolvePresentation("?view=3d", "2d"), "3d")
  assert.equal(resolve.resolvePresentation("?view=2d", "3d"), "2d")
  assert.equal(resolve.resolvePresentation("?view=film", "3d"), "3d")

  const square = shape.parseSvgPath("M0,0 L10,0 L10,10 Z")
  assert.deepEqual(square.map((command) => command.op), ["M", "L", "L", "Z"])

  for (const [name, path] of Object.entries(paths.markPaths)) {
    const commands = shape.parseSvgPath(path)
    assert.ok(commands.some((command) => command.op === "M"), name)
    assert.ok(commands.some((command) => command.op === "Z"), name)
    const bounds = shape.pathBounds(commands)
    assert.ok(Number.isFinite(bounds.minX) && bounds.maxX > bounds.minX, name)
  }

  const right = shape.pathBounds(shape.parseSvgPath(paths.markPaths.hornR))
  const left = shape.pathBounds(shape.parseSvgPath(paths.markPaths.hornL))
  const body = shape.pathBounds(shape.parseSvgPath(paths.markPaths.body))
  assert.ok(right.maxX > 490)
  assert.ok(left.minX < 20)
  assert.ok(body.maxX - body.minX > 180)

  const rig = geometry.createMarkRig("#fff9f4", "draft")
  assert.ok(rig.width > 2 && rig.width < 3)
  assert.ok(rig.height > 1)
  assert.ok(rig.hornL && rig.hornR)
  let meshes = 0
  rig.wrapper.traverse((node) => {
    if (!node.isMesh) return
    meshes += 1
    const position = node.geometry.attributes.position
    assert.ok(position.count > 12, node.name)
    for (let index = 0; index < position.count; index += Math.ceil(position.count / 24)) {
      assert.ok(Number.isFinite(position.getX(index)), node.name)
      assert.ok(Number.isFinite(position.getY(index)), node.name)
      assert.ok(Number.isFinite(position.getZ(index)), node.name)
    }
  })
  assert.equal(meshes, 8)
  rig.geometries.forEach((item) => item.dispose())
  rig.materials.forEach((item) => item.dispose())

  assert.equal(en.hero.title, "We turn complex ideas into exceptional software systems.")
  assert.equal(ar.hero.title, "نحوّل الأفكار المعقدة إلى أنظمة برمجية استثنائية.")
  assert.equal(en.projects.items.length, 4)
  assert.equal(ar.projects.items.length, 4)
  assert.deepEqual(en.projects.items.map((item) => item.name), ar.projects.items.map((item) => item.name))
  assert.equal(en.services.items.length, ar.services.items.length)
  assert.equal(en.method.steps.length, ar.method.steps.length)
  assert.ok(en.intro.tagline)
  assert.ok(ar.intro.tagline)
  assert.equal(en.presentation.flat, "2D")
  assert.equal(en.presentation.spatial, "3D")
  assert.equal(ar.presentation.flat, "2D")
  assert.equal(ar.presentation.spatial, "3D")
  assert.equal(en.bay.log.length, 4)
  assert.equal(ar.bay.log.length, 4)
  assert.deepEqual(keys(en), keys(ar))
} finally {
  await server.close()
}

function keys(value, prefix = "") {
  if (value === null || typeof value !== "object") return [prefix]
  if (Array.isArray(value)) return value.flatMap((item, index) => keys(item, `${prefix}[${index}]`))
  return Object.keys(value).sort().flatMap((key) => keys(value[key], prefix ? `${prefix}.${key}` : key))
}

console.log("presentation checks passed")
