export type Facility = {
  id: string
  name: string
  capacity: number
}

export type Milestone = {
  id: string
  label: string
  dayOffset: number
}

export type DocumentAttachment = {
  id: string
  name: string
  url: string
  uploadedAt: string
}

export type Study = {
  id: string
  number: string
  ceua: string
  animalsTotal: number
  animalsMale: number
  animalsFemale: number
  facilityId: string
  status: 'Planejado' | 'Ativo' | 'Concluído'
  d0Date: string | null
  milestones: Milestone[]
  investigator: string
  attachments?: DocumentAttachment[]
}

export type UserRole = 'Manager' | 'Researcher' | 'Intern'

export type AuditLog = {
  id: string
  timestamp: string
  userRole: UserRole
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  entityType: 'Study' | 'Facility'
  entityId: string
  details: string
  oldValue?: string
  newValue?: string
}
