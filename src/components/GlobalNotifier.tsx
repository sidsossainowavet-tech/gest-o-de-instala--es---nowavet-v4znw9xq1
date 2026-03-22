import { useEffect, useRef } from 'react'
import useAppStore from '@/stores/useAppStore'
import { getFacilityStats, isStudyActiveOrQuarantined } from '@/lib/facility-utils'
import { toast } from 'sonner'
import { MessageSquareWarning } from 'lucide-react'

export function GlobalNotifier() {
  const { facilities, studies, currentUserRole, globalSettings, clearSyncQueue } = useAppStore()
  const notifiedWaitlists = useRef(new Set<string>())
  const notifiedOccupancy = useRef(false)

  // PWA Offline Sync and Update Notifications
  useEffect(() => {
    const handleOnline = () => {
      const queueStr = localStorage.getItem('vetclinical_sync_queue')
      const queue = queueStr ? JSON.parse(queueStr) : []

      if (queue.length > 0) {
        toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
          loading: `Conexão restabelecida. Sincronizando ${queue.length} alterações com o servidor...`,
          success: () => {
            clearSyncQueue()
            return 'Sincronização concluída com sucesso!'
          },
          error: 'Erro na sincronização',
        })
      } else {
        toast.success('Você está online novamente.', { id: 'online-toast' })
      }
    }

    const handleOffline = () => {
      toast.warning(
        'Conexão perdida. Modo offline ativado. As alterações serão salvas localmente.',
        { id: 'offline-toast', duration: 5000 },
      )
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Service Worker Updates
    const handleSWUpdate = () => {
      toast.info('New version available. Click to update.', {
        action: {
          label: 'Update',
          onClick: () => window.location.reload(),
        },
        duration: Infinity,
      })
    }
    window.addEventListener('sw-updated', handleSWUpdate)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('sw-updated', handleSWUpdate)
    }
  }, [clearSyncQueue])

  useEffect(() => {
    if (currentUserRole !== 'Manager') return

    // Occupancy Goals Monitoring
    if (!notifiedOccupancy.current) {
      const totalCap = facilities.reduce(
        (acc, f) => acc + (f.isUnderMaintenance ? 0 : f.capacity),
        0,
      )
      const currentOccupied = studies
        .filter((s) => isStudyActiveOrQuarantined(s))
        .reduce((acc, s) => acc + s.animalsTotal, 0)

      const perc = totalCap > 0 ? Math.round((currentOccupied / totalCap) * 100) : 0

      if (perc > globalSettings.occupancyGoal + 10 && globalSettings.extremeUrgencyAlerts) {
        if (globalSettings.enableSms) {
          toast.error(
            <div className="flex flex-col gap-1">
              <span className="font-bold flex items-center gap-2">
                <MessageSquareWarning className="h-4 w-4 text-red-500" />
                SMS DISPARADO: {globalSettings.smsPhone}
              </span>
              <span>
                ALERTA CRÍTICO: Ocupação atingiu {perc}%, superando a meta de{' '}
                {globalSettings.occupancyGoal}%.
              </span>
            </div>,
            { duration: 15000, id: 'sms-alert-high' },
          )
        } else {
          toast.warning(
            `Atenção: Ocupação global (${perc}%) superou a meta estabelecida (${globalSettings.occupancyGoal}%).`,
            { duration: 10000 },
          )
        }
        notifiedOccupancy.current = true
      } else if (perc < globalSettings.occupancyGoal - 20) {
        toast.info(
          `Aviso: Ocupação global (${perc}%) está abaixo da meta (${globalSettings.occupancyGoal}%).`,
          { duration: 10000 },
        )
        notifiedOccupancy.current = true
      }
    }

    // Waitlist notifications
    facilities.forEach((f) => {
      if (f.waitlist && f.waitlist.length > 0) {
        const stats = getFacilityStats(f, studies)

        if (stats.quarantinedSlots === 0 && stats.effectiveCapacity - stats.occupied > 0) {
          const firstInLine = f.waitlist[0]
          const notificationKey = `${f.id}-${firstInLine.studyId}`

          if (!notifiedWaitlists.current.has(notificationKey)) {
            notifiedWaitlists.current.add(notificationKey)

            const study = studies.find((s) => s.id === firstInLine.studyId)

            toast.info(`Vagas liberadas em ${f.name}`, {
              description: `A quarentena expirou e há capacidade. O estudo prioritário ${study?.number || 'Pendente'} pode ser confirmado.`,
              duration: 10000,
              icon: '⚠️',
            })
          }
        }
      }
    })
  }, [facilities, studies, currentUserRole, globalSettings])

  return null
}
