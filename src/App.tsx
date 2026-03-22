import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Layout from './components/Layout'
import Index from './pages/Index'
import Facilities from './pages/Facilities'
import Studies from './pages/Studies'
import Reports from './pages/Reports'
import AuditLogs from './pages/AuditLogs'
import NotFound from './pages/NotFound'
import { AppStoreProvider } from './stores/useAppStore'

const App = () => (
  <AppStoreProvider>
    <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/instalacoes" element={<Facilities />} />
            <Route path="/estudos" element={<Studies />} />
            <Route path="/relatorios" element={<Reports />} />
            <Route path="/auditoria" element={<AuditLogs />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  </AppStoreProvider>
)

export default App
