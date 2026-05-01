import { create } from 'zustand'

const getSavedTheme = () => {
  try { return localStorage.getItem('zephyr-theme') || 'dark' } catch { return 'dark' }
}
const getSavedLang = () => {
  try { return localStorage.getItem('zephyr-lang') || 'en' } catch { return 'en' }
}
const getSavedFavorites = () => {
  try { return JSON.parse(localStorage.getItem('zephyr-favorites') || '[]') } catch { return [] }
}

const useAppStore = create((set, get) => ({
  // Theme
  theme: getSavedTheme(),
  toggleTheme: () => set((s) => {
    const next = s.theme === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('zephyr-theme', next) } catch {}
    document.documentElement.setAttribute('data-theme', next)
    return { theme: next }
  }),

  // Language
  lang: getSavedLang(),
  setLang: (lang) => {
    try { localStorage.setItem('zephyr-lang', lang) } catch {}
    // Set dir for RTL languages
    const rtlLangs = ['ar', 'ur']
    document.documentElement.setAttribute('dir', rtlLangs.includes(lang) ? 'rtl' : 'ltr')
    document.documentElement.setAttribute('lang', lang)
    set({ lang })
  },

  // Current location
  location: null,
  setLocation: (loc) => set({ location: loc }),

  locationDetected: false,
  setLocationDetected: (v) => set({ locationDetected: v }),

  // Map layer
  mapLayer: 'precipitation',
  setMapLayer: (l) => set({ mapLayer: l }),

  // Extended forecast months
  extendedMonths: 3,
  setExtendedMonths: (m) => set({ extendedMonths: m }),

  // Favorite locations
  favorites: getSavedFavorites(),
  addFavorite: (loc) => {
    const favs = get().favorites
    if (favs.find(f => f.city === loc.city && f.country === loc.country)) return
    const next = [...favs, { ...loc, id: `${loc.city}-${loc.country}` }]
    try { localStorage.setItem('zephyr-favorites', JSON.stringify(next)) } catch {}
    set({ favorites: next })
  },
  removeFavorite: (id) => {
    const next = get().favorites.filter(f => f.id !== id)
    try { localStorage.setItem('zephyr-favorites', JSON.stringify(next)) } catch {}
    set({ favorites: next })
  },

  // Chatbot
  chatOpen: false,
  setChatOpen: (v) => set({ chatOpen: v }),
}))

export default useAppStore