import { Facility, Study } from '@/lib/types'

export function getFacilityStats(facility: Facility, studies: Study[]) {
  const activeStudies = studies.filter((s) => s.status === 'Ativo' && s.facilityId === facility.id)
  const occupied = activeStudies.reduce((acc, s) => acc + s.animalsTotal, 0)

  const activeStudiesCount = activeStudies.length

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

  return { occupied, activeStudiesCount, effectiveCapacity, perc, isBlocked, suggestion }
}
