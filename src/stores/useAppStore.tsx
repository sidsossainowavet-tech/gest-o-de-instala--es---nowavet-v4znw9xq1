import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Facility, Study } from '@/lib/types'

interface AppStoreContextType {
  facilities: Facility[]
  studies: Study[]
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
      { id: 'm3', label: 'Avaliação Clínica', dayOffset: 14 },
    ],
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
  },
]

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined)

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const [facilities, setFacilities] = useState<Facility[]>(INITIAL_FACILITIES)
  const [studies, setStudies] = useState<Study[]>(INITIAL_STUDIES)

  const addFacility = (facility: Facility) => setFacilities((prev) => [...prev, facility])
  const addStudy = (study: Study) => setStudies((prev) => [...prev, study])
  const updateStudy = (study: Study) =>
    setStudies((prev) => prev.map((s) => (s.id === study.id ? study : s)))
  const deleteStudy = (id: string) => setStudies((prev) => prev.filter((s) => s.id !== id))

  return (
    <AppStoreContext.Provider
      value={{ facilities, studies, addFacility, addStudy, updateStudy, deleteStudy }}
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
