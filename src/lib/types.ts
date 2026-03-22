export type Facility = {
  id: string
  name: string
  capacity: number
  isUnderMaintenance?: boolean
  waitlist?: { studyId: string; addedAt: string }[]
}

export type Milestone = {
  id: string
  label: string
  dayOffset: number
}

export type UserRole = 'Manager' | 'Researcher' | 'Intern' | 'Technician' | 'Viewer'

export type DigitalSignature = {
  signedBy: string
  role: UserRole
  timestamp: string
}

export type DocumentAttachment = {
  id: string
  name: string
  url: string
  uploadedAt: string
  signature?: DigitalSignature
}

export type ChatMessage = {
  id: string
  senderName: string
  senderRole: UserRole
  text: string
  timestamp: string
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
  conclusionDate?: string | null
  d0Date: string | null
  milestones: Milestone[]
  investigator: string
  attachments?: DocumentAttachment[]
  chatMessages?: ChatMessage[]
  scheduleSignature?: DigitalSignature
}

export type AuditLog = {
  id: string
  timestamp: string
  userRole: UserRole
  userName?: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  entityType: 'Study' | 'Facility' | 'User' | 'Capacity'
  entityId: string
  details: string
  oldValue?: string
  newValue?: string
}

export type AccessSchedule = {
  isRestricted: boolean
  allowedDays: number[]
  startTime: string
  endTime: string
}

export type SystemUser = {
  id: string
  name: string
  email: string
  phone: string
  password?: string
  role: UserRole
  schedule: AccessSchedule
  avatarUrl?: string
}

export type MonthlyCapacity = {
  id: string
  month: number
  year: number
  maxSlots: number
}
