import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Facility, Study, AuditLog, UserRole } from '@/lib/types'

interface AppStoreContextType {
  facilities: Facility[]
  studies: Study[]
  auditLogs: AuditLog[]
  currentUserRole: UserRole
  setCurrentUserRole: (role: UserRole) => void
  addFacility: (facility: Facility) => void
  addStudy: (study: Study) => void
  updateStudy: (study: Study) => void
  deleteStudy: (id: string) => void
}

const INITIAL_FACILITIES: Facility[] = [
  { id: 'f1', name: 'Gatil A', capacity: 20 },
  { id: 'f2', name: 'Canil Sul', capacity: 40 },
  { id: 'f3', name: 'Biotério Central', capacity: 100 },
]

const INITIAL_STUDIES: Study[] = [
  {
    id: 's1',
    number: 'EST-2024-001',
    ceua: 'CEUA-1234/24',
    animalsTotal: 10,
    animalsMale: 5,
    animalsFemale: 5,
    facilityId: 'f1',
    status: 'Ativo',
    d0Date: new Date().toISOString(),
    investigator: 'Dra. Ana Silva',
    milestones: [
      { id: 'm1', label: 'Aclimatação', dayOffset: -7 },
      { id: 'm2', label: 'Primeira Dose', dayOffset: 0 },
      { id: 'm3', label: 'Avaliação Clínica', dayOffset: 2 },
    ],
    attachments: [],
  },
  {
    id: 's2',
    number: 'EST-2024-002',
    ceua: 'CEUA-9876/24',
    animalsTotal: 30,
    animalsMale: 15,
    animalsFemale: 15,
    facilityId: 'f2',
    status: 'Planejado',
    d0Date: null,
    investigator: 'Dr. Carlos Mendes',
    milestones: [
      { id: 'm4', label: 'Chegada', dayOffset: -3 },
      { id: 'm5', label: 'Início', dayOffset: 0 },
    ],
    attachments: [],
  },
]

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log1',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    userRole: 'Manager',
    action: 'CREATE',
    entityType: 'Study',
    entityId: 's1',
    details: 'Estudo EST-2024-001 criado no sistema.',
  },
]

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined)

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const [facilities, setFacilities] = useState<Facility[]>(INITIAL_FACILITIES)
  const [studies, setStudies] = useState<Study[]>(INITIAL_STUDIES)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS)
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('Manager')

  const logAction = (
    action: AuditLog['action'],
    entityType: AuditLog['entityType'],
    entityId: string,
    details: string,
    oldValue?: string,
    newValue?: string,
  ) => {
    const newLog: AuditLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      userRole: currentUserRole,
      action,
      entityType,
      entityId,
      details,
      oldValue,
      newValue,
    }
    setAuditLogs((prev) => [newLog, ...prev])
  }

  const addFacility = (facility: Facility) => {
    setFacilities((prev) => [...prev, facility])
    logAction('CREATE', 'Facility', facility.id, `Instalação ${facility.name} criada.`)
  }

  const addStudy = (study: Study) => {
    setStudies((prev) => [...prev, study])
    logAction(
      'CREATE',
      'Study',
      study.id,
      `Estudo ${study.number} criado.`,
      undefined,
      JSON.stringify({ status: study.status, animals: study.animalsTotal }),
    )
  }

  const updateStudy = (study: Study) => {
    const oldStudy = studies.find((s) => s.id === study.id)
    setStudies((prev) => prev.map((s) => (s.id === study.id ? study : s)))
    logAction(
      'UPDATE',
      'Study',
      study.id,
      `Estudo ${study.number} atualizado.`,
      oldStudy ? JSON.stringify({ status: oldStudy.status }) : undefined,
      JSON.stringify({ status: study.status }),
    )
  }

  const deleteStudy = (id: string) => {
    const oldStudy = studies.find((s) => s.id === id)
    setStudies((prev) => prev.filter((s) => s.id !== id))
    if (oldStudy) {
      logAction('DELETE', 'Study', id, `Estudo ${oldStudy.number} excluído do sistema.`)
    }
  }

  return (
    <AppStoreContext.Provider
      value={{
        facilities,
        studies,
        auditLogs,
        currentUserRole,
        setCurrentUserRole,
        addFacility,
        addStudy,
        updateStudy,
        deleteStudy,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  )
}

export default function useAppStore() {
  const context = useContext(AppStoreContext)
  if (!context) {
    throw new Error('useAppStore must be used within an AppStoreProvider')
  }
  return context
}
