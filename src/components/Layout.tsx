import { useEffect, useRef } from 'react'
import { Outlet } from 'react-router-dom'
import { toast } from 'sonner'
import { addDays, differenceInDays } from 'date-fns'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from './AppSidebar'
import Header from './Header'
import { CloudStatusBadge } from './CloudStatusBadge'
import useAppStore from '@/stores/useAppStore'

export default function Layout() {
  const { studies, currentUserRole, facilities } = useAppStore()
  const notified = useRef(false)

  useEffect(() => {
    if (currentUserRole === 'Intern') return

    let notificationsCount = 0

    if (!notified.current) {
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
    }

    if (currentUserRole === 'Manager') {
      const notifiedReleasesStr = localStorage.getItem('notified_releases')
      const notifiedReleases: string[] = notifiedReleasesStr ? JSON.parse(notifiedReleasesStr) : []
      let newNotified = [...notifiedReleases]

      studies.forEach((s) => {
        if (s.status === 'Concluído' && s.conclusionDate) {
          const conclusion = new Date(s.conclusionDate)
          const diff = differenceInDays(new Date(), conclusion)

          if (diff > 5 && !notifiedReleases.includes(s.id)) {
            const facility = facilities.find((f) => f.id === s.facilityId)
            const fName = facility ? facility.name : `ID: ${s.facilityId}`

            setTimeout(
              () => {
                toast.success(
                  `A vaga ${fName} foi liberada e está disponível para novos agendamentos.`,
                  { duration: 10000 },
                )
              },
              1000 + notificationsCount * 1500,
            )

            notificationsCount++
            newNotified.push(s.id)
          }
        }
      })

      if (newNotified.length > notifiedReleases.length) {
        localStorage.setItem('notified_releases', JSON.stringify(newNotified))
      }
    }
  }, [studies, currentUserRole, facilities])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col min-h-screen bg-slate-50/40 dark:bg-background relative">
        <Header />
        <CloudStatusBadge />
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden animate-fade-in">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
