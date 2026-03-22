import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { toast } from 'sonner'
import { addDays, differenceInDays } from 'date-fns'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from './AppSidebar'
import Header from './Header'
import useAppStore from '@/stores/useAppStore'

export default function Layout() {
  const { studies, currentUserRole } = useAppStore()
  const notified = useRef(false)

  useEffect(() => {
    if (currentUserRole === 'Intern') return
    if (notified.current) return

    let notificationsCount = 0
    studies.forEach((s) => {
      if (s.status !== 'Ativo' || !s.d0Date) return
      const d0 = new Date(s.d0Date)
      s.milestones.forEach((m) => {
        const mDate = addDays(d0, m.dayOffset)
        const diff = differenceInDays(mDate, new Date())
        if (diff >= 0 && diff <= 3) {
          setTimeout(
            () => {
              toast.info(
                `ALERTA: Procedimento "${m.label}" do estudo ${s.number} está agendado para os próximos dias (${diff} dias).`,
                { duration: 8000 },
              )
            },
            1000 + notificationsCount * 1500,
          )
          notificationsCount++
        }
      })
    })

    if (notificationsCount > 0) {
      notified.current = true
    }
  }, [studies, currentUserRole])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col min-h-screen bg-slate-50/40 dark:bg-background">
        <Header />
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden animate-fade-in">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
