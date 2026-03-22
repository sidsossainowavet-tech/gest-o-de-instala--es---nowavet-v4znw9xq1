import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Layout from './components/Layout'
import Index from './pages/Index'
import Facilities from './pages/Facilities'
import Studies from './pages/Studies'
import Reports from './pages/Reports'
import CapacityPlanning from './pages/CapacityPlanning'
import AuditLogs from './pages/AuditLogs'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import Users from './pages/Users'
import Tutorial from './pages/Tutorial'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import ProtectedRoute from './components/ProtectedRoute'
import PhysicalCapacityReport from './pages/PhysicalCapacityReport'
import AvailabilityCalendar from './pages/AvailabilityCalendar'
import { AppStoreProvider } from './stores/useAppStore'
import { GlobalNotifier } from './components/GlobalNotifier'

const App = () => (
  <AppStoreProvider>
    <GlobalNotifier />
    <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/esqueci-a-senha" element={<ForgotPassword />} />
          <Route path="/redefinir-senha" element={<ResetPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/instalacoes" element={<Facilities />} />
              <Route path="/estudos" element={<Studies />} />
              <Route path="/relatorio-estruturas" element={<PhysicalCapacityReport />} />
              <Route path="/calendario-disponibilidade" element={<AvailabilityCalendar />} />
              <Route path="/relatorios" element={<Reports />} />
              <Route path="/capacidade" element={<CapacityPlanning />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/auditoria" element={<AuditLogs />} />
              <Route path="/usuarios" element={<Users />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/tutorial" element={<Tutorial />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  </AppStoreProvider>
)

export default App
