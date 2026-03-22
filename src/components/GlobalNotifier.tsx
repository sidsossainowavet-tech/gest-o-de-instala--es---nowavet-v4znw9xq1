import { useEffect, useRef } from 'react'
import useAppStore from '@/stores/useAppStore'
import { getFacilityStats } from '@/lib/facility-utils'
import { toast } from 'sonner'

export function GlobalNotifier() {
  const { facilities, studies, currentUserRole } = useAppStore()
  const notifiedWaitlists = useRef(new Set<string>())

  useEffect(() => {
    // Only Managers or higher level should probably get these operational alerts,
    // but the requirement says "notify the administrator".
    if (currentUserRole !== 'Manager') return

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
  }, [facilities, studies, currentUserRole])

  return null
}
