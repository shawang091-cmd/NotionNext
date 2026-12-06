export function normalizeAppearance(value, fallback = 'system') {
  if (value === 'dark' || value === 'true') return 'dark'
  if (value === 'light' || value === 'false') return 'light'
  if (value === 'system' || value === 'auto') return 'system'
  return fallback
}

// One controller owns system changes, manual overrides and cross-tab updates.
export function createAppearanceController({ window, document, defaultAppearance = 'auto', onChange }) {
  const fallback = normalizeAppearance(defaultAppearance)
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const read = () => {
    try { return normalizeAppearance(window.localStorage.getItem('darkMode'), fallback) } catch { return fallback }
  }
  let preference = read()
  const query = new URLSearchParams(window.location.search).get('mode')
  if (query) preference = normalizeAppearance(query, preference)
  const apply = () => {
    const isDarkMode = preference === 'dark' || (preference === 'system' && media.matches)
    document.documentElement.classList.toggle('dark', isDarkMode)
    document.documentElement.classList.toggle('light', !isDarkMode)
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light'
    onChange({ preference, isDarkMode })
  }
  const onStorage = event => {
    if (event.key !== 'darkMode' && event.key !== null) return
    preference = read()
    apply()
  }
  media.addEventListener('change', apply)
  window.addEventListener('storage', onStorage)
  apply()
  return {
    setPreference(value) {
      preference = normalizeAppearance(value)
      try { window.localStorage.setItem('darkMode', preference === 'system' ? 'auto' : preference) } catch {}
      apply()
    },
    destroy() {
      media.removeEventListener('change', apply)
      window.removeEventListener('storage', onStorage)
    }
  }
}

// Runs before paint. Keep storage optional (private browsing can deny access).
export function getAppearanceScript(defaultAppearance = 'auto') {
  return `(function() {
    var preference = ${JSON.stringify(defaultAppearance)};
    try { preference = localStorage.getItem('darkMode') || preference; } catch (error) {}
    var query = new URLSearchParams(window.location.search).get('mode');
    if (query && ['dark', 'light', 'true', 'false', 'auto', 'system'].includes(query)) preference = query;
    var manualDark = preference === 'dark' || preference === 'true';
    var manualLight = preference === 'light' || preference === 'false';
    var dark = manualDark || (!manualLight && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  })()`
}
