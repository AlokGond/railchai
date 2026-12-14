import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './pnr.css'
import './ops-console.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
