import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import useAppStore from './store/useAppStore'
import Header from './components/layout/Header'
import Dashboard from './pages/Dashboard'
import ExtendedForecast from './pages/ExtendedForecast'
import CustomForecast from './pages/CustomForecast'
import WeatherChatbot from './components/ui/WeatherChatbot'

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus:false, retry:1 } },
})

export default function App() {
  const { theme, lang } = useAppStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const rtlLangs = ['ar', 'ur']
    document.documentElement.setAttribute('dir',  rtlLangs.includes(lang) ? 'rtl' : 'ltr')
    document.documentElement.setAttribute('lang', lang)
  }, [lang])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/"         element={<Dashboard />} />
          <Route path="/extended" element={<ExtendedForecast />} />
          <Route path="/custom"   element={<CustomForecast />} />
        </Routes>
        <WeatherChatbot />
        <Toaster position="bottom-right" toastOptions={{
          duration: 3000,
          style: {
            background:'var(--bg-surface)', color:'var(--txt)',
            border:'1px solid var(--border-md)',
            fontFamily:'var(--font-sans)', fontSize:'13px',
            borderRadius:'var(--r-md)', boxShadow:'var(--shadow)',
          },
        }}/>
      </BrowserRouter>
    </QueryClientProvider>
  )
}