import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const walk = directory => readdirSync(directory, { withFileTypes: true })
  .flatMap(entry => entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)])
const files = walk(root).filter(file => /\.jsx?$/.test(file))
const nameOf = file => relative(root, file).split(sep).join('/')
const featureOf = name => /^features\/[^/]+/.exec(name)?.[0]
const dependencies = file => [...readFileSync(file, 'utf8')
  .matchAll(/(?:\bfrom\s*|\bimport\s*)['"](\.[^'"]+)['"]/g)]
  .map(match => resolve(dirname(file), match[1]))

test('relative imports resolve and shared code stays independent of app and features', () => {
  for (const legacy of ['routes', 'shared/components', 'shared/services', 'features/auth', 'features/admin',
    'features/learning', 'features/settings', 'features/workspace', 'features/content-catalog',
    'features/vocabulary', 'features/review', 'features/practice', 'assets/vite.svg', 'assets/react.svg']) {
    assert.ok(!existsSync(join(root, legacy)), `Retired scaffold remains: ${legacy}`)
  }
  for (const file of files) for (const dependency of dependencies(file)) {
    assert.ok(existsSync(dependency), `${nameOf(file)} references missing ${nameOf(dependency)}`)
    if (nameOf(file).startsWith('shared/')) {
      assert.ok(!/^(app|features)\//.test(nameOf(dependency)), `${nameOf(file)} depends on ${nameOf(dependency)}`)
    }
  }
})

test('consumers use feature public entries and module imports have no cycles', () => {
  const graph = new Map(files.map(file => [file, dependencies(file).filter(dependency => /\.jsx?$/.test(dependency))]))
  for (const [file, imports] of graph) for (const dependency of imports) {
    if (featureOf(nameOf(dependency)) && featureOf(nameOf(file)) !== featureOf(nameOf(dependency))) {
      assert.match(nameOf(dependency), /^features\/[^/]+\/index\.jsx?$/, `${nameOf(file)} imports feature internals`)
    }
  }
  const done = new Set()
  function visit(file, active = []) {
    assert.ok(!active.includes(file), `Import cycle: ${[...active, file].map(nameOf).join(' → ')}`)
    if (done.has(file)) return
    for (const dependency of graph.get(file) ?? []) visit(dependency, [...active, file])
    done.add(file)
  }
  for (const file of graph.keys()) visit(file)
})
