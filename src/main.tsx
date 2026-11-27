import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import './index.css'
import App from './App.tsx'

// Follow the OS light/dark preference using Bootstrap's built-in color modes.
const dark = window.matchMedia('(prefers-color-scheme: dark)')
const applyTheme = () =>
  document.documentElement.setAttribute('data-bs-theme', dark.matches ? 'dark' : 'light')
applyTheme()
dark.addEventListener('change', applyTheme)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
