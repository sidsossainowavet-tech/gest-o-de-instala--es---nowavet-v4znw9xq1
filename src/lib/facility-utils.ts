import { Facility, Study } from '@/lib/types'
import { differenceInDays } from 'date-fns'

export function isStudyQuarantined(study: Study, date: Date = new Date()): boolean {
  if (study.status !== 'Concluído' || !study.conclusionDate) return false
  const conclusion = new Date(study.conclusionDate)
  const diff = differenceInDays(date, conclusion)
  return diff >= 0 && diff <= 5
}

export function isStudyActiveOrQuarantined(study: Study, date: Date = new Date()): boolean {
  if (study.status === 'Ativo') return true
  if (study.status === 'Concluído') {
    return isStudyQuarantined(study, date)
  }
  return false
}

export function getFacilityOccupancy(
  facilityId: string,
  studies: Study[],
  date: Date = new Date(),
) {
  const occupyingStudies = studies.filter(
    (s) => s.facilityId === facilityId && isStudyActiveOrQuarantined(s, date),
  )
  const occupied = occupyingStudies.reduce((acc, s) => acc + s.animalsTotal, 0)
  const activeCount = occupyingStudies.filter((s) => s.status === 'Ativo').length
  const quarantinedCount = occupyingStudies.length - activeCount

  return { occupied, activeCount, quarantinedCount }
}

export function getFacilityStats(facility: Facility, studies: Study[]) {
  const { occupied, activeCount } = getFacilityOccupancy(facility.id, studies)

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
    effectiveCapacity,
    perc,
    isBlocked,
    suggestion,
  }
}
