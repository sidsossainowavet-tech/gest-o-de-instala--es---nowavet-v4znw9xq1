import { Facility, Study } from '@/lib/types'
import { differenceInDays, addDays } from 'date-fns'

export function isStudyActiveOnDate(study: Study, date: Date = new Date()): boolean {
  if (study.status === 'Rejeitado' || study.status === 'Pendente') return false
  if (!study.startDate) return false

  const start = new Date(study.startDate)
  start.setHours(0, 0, 0, 0)

  let end = study.endDate ? new Date(study.endDate) : start
  if (study.status === 'Concluído' && study.conclusionDate) {
    end = new Date(study.conclusionDate)
  }
  end.setHours(23, 59, 59, 999)

  // Studies remain occupying capacity for 5 days of quarantine after conclusion
  const quarantinedEnd = addDays(end, 5)

  return date >= start && date <= quarantinedEnd
}

export function isStudyActiveOrQuarantined(study: Study): boolean {
  return isStudyActiveOnDate(study, new Date())
}

export function getFacilityOccupancy(
  facilityId: string,
  studies: Study[],
  date: Date = new Date(),
) {
  const occupyingStudies = studies.filter(
    (s) => s.facilityId === facilityId && isStudyActiveOnDate(s, date),
  )

  const occupied = occupyingStudies.reduce((acc, s) => acc + (s.allocatedSlots || 0), 0)
  const activeCount = occupyingStudies.filter((s) => s.status === 'Ativo').length

  const quarantinedStudies = occupyingStudies.filter((s) => s.status !== 'Ativo')
  const quarantinedCount = quarantinedStudies.length
  const quarantinedSlots = quarantinedStudies.reduce((acc, s) => acc + (s.allocatedSlots || 0), 0)

  return { occupied, activeCount, quarantinedCount, quarantinedSlots }
}

export function getFacilityStats(facility: Facility, studies: Study[]) {
  const { occupied, activeCount, quarantinedCount, quarantinedSlots } = getFacilityOccupancy(
    facility.id,
    studies,
  )

  const effectiveCapacity = facility.isUnderMaintenance ? 0 : facility.capacity

  const perc = facility.capacity > 0 ? Math.round((occupied / facility.capacity) * 100) : 0

  const isBlocked = facility.isUnderMaintenance || perc >= 100

  let suggestion = null
  if (!facility.isUnderMaintenance) {
    if (perc >= 100) {
      suggestion = { type: 'increase', text: 'Sugestão: Aumentar capacidade (Frequente lotação)' }
    } else if (perc <= 20) {
      suggestion = { type: 'decrease', text: 'Sugestão: Reduzir capacidade (Subutilização)' }
    }
  }

  return {
    occupied,
    activeStudiesCount: activeCount,
    quarantinedCount,
    quarantinedSlots,
    effectiveCapacity,
    perc,
    isBlocked,
    suggestion,
  }
}
