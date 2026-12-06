import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { createAppearanceController, getAppearanceScript } from '../lib/appearance.mjs'

function browser({ stored = null, dark = false, denied = false } = {}) {
  const classes = new Set(['unrelated'])
  const media = Object.assign(new EventTarget(), { matches: dark })
  const storage = {
    getItem() { if (denied) throw new Error('Denied'); return stored },
    setItem(_key, value) { if (denied) throw new Error('Denied'); stored = value }
  }
  const window = Object.assign(new EventTarget(), { matchMedia: () => media, localStorage: storage, location: { search: '' } })
  const document = { documentElement: { classList: { toggle(name, enabled) { enabled ? classes.add(name) : classes.delete(name) } }, style: {} } }
  return {
    window, document, classes, storage, media,
    scheme(value) { media.matches = value; media.dispatchEvent(new Event('change')) },
    stored: () => stored
  }
}

test('system changes apply live; manual choice persists until auto is restored', () => {
  const env = browser()
  let state
  const controller = createAppearanceController({ ...env, onChange: next => { state = next } })
  assert.deepEqual(state, { preference: 'system', isDarkMode: false })
  env.scheme(true)
  assert.equal(state.isDarkMode, true)
  controller.setPreference('light')
  env.scheme(false)
  env.scheme(true)
  assert.equal(state.isDarkMode, false)
  assert.equal(env.stored(), 'light')
  assert.equal(env.classes.has('unrelated'), true)
  controller.destroy()
  const restored = createAppearanceController({ ...env, onChange: next => { state = next } })
  assert.equal(state.preference, 'light')
  restored.setPreference('system')
  assert.equal(state.isDarkMode, true)
  assert.equal(env.stored(), 'auto')
  restored.destroy()
  env.scheme(false)
  assert.equal(state.isDarkMode, true, 'listener removed on cleanup')
})

test('legacy manual preferences and cross-tab updates remain supported', () => {
  const env = browser({ stored: 'false', dark: true })
  let state
  const controller = createAppearanceController({ ...env, onChange: next => { state = next } })
  assert.equal(state.isDarkMode, false)
  env.storage.setItem('darkMode', 'true')
  env.window.dispatchEvent(Object.assign(new Event('storage'), { key: 'darkMode' }))
  assert.equal(state.isDarkMode, true)
  env.storage.setItem('darkMode', null)
  env.window.dispatchEvent(Object.assign(new Event('storage'), { key: null }))
  assert.equal(state.preference, 'system')
  controller.destroy()
})

test('blocked storage does not break automatic or manual appearance', () => {
  const env = browser({ denied: true, dark: true })
  let state
  const controller = createAppearanceController({ ...env, onChange: next => { state = next } })
  assert.equal(state.isDarkMode, true)
  controller.setPreference('light')
  assert.equal(state.isDarkMode, false)
  controller.destroy()
})

test('first paint and hydrated controller agree for system and saved preferences', () => {
  for (const stored of [null, 'auto', 'system', 'true', 'false', 'dark', 'light']) {
    for (const dark of [false, true]) {
      const env = browser({ stored, dark })
      vm.runInNewContext(getAppearanceScript(), { window: env.window, document: env.document, localStorage: env.storage, URLSearchParams })
      const initialDark = env.classes.has('dark')
      let state
      const controller = createAppearanceController({ ...env, onChange: next => { state = next } })
      assert.equal(state.isDarkMode, initialDark, `${stored} / system dark ${dark}`)
      assert.equal(env.document.documentElement.style.colorScheme, initialDark ? 'dark' : 'light')
      controller.destroy()
    }
  }
  const env = browser({ denied: true, dark: true })
  vm.runInNewContext(getAppearanceScript(), { window: env.window, document: env.document, localStorage: env.storage, URLSearchParams })
  assert.equal(env.classes.has('dark'), true)
})
