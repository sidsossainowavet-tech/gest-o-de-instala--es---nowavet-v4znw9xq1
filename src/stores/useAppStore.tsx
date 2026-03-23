import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'
import {
  Facility,
  Study,
  AuditLog,
  UserRole,
  SystemUser,
  MonthlyCapacity,
  GlobalSettings,
  UserPermissions,
} from '@/lib/types'

interface AppStoreContextType {
  facilities: Facility[]
  studies: Study[]
  auditLogs: AuditLog[]
  users: SystemUser[]
  monthlyCapacities: MonthlyCapacity[]
  globalSettings: GlobalSettings
  currentUserRole: UserRole
  setCurrentUserRole: (role: UserRole) => void
  isAuthenticated: boolean
  currentUser: SystemUser | null
  login: (email: string, password?: string) => boolean
  logout: () => void
  hasPermission: (permission: keyof UserPermissions) => boolean
  addFacility: (facility: Facility) => void
  updateFacility: (facility: Facility) => void
  deleteFacility: (id: string) => void
  addToWaitlist: (facilityId: string, studyId: string) => void
  removeFromWaitlist: (facilityId: string, studyId: string) => void
  addStudy: (study: Study) => void
  updateStudy: (study: Study) => void
  deleteStudy: (id: string) => void
  addUser: (user: SystemUser) => void
  updateUser: (user: SystemUser) => void
  deleteUser: (id: string) => void
  setMonthlyCapacity: (capacity: MonthlyCapacity) => void
  updateGlobalSettings: (settings: Partial<GlobalSettings>) => void
  clearSyncQueue: () => void
}

const INITIAL_FACILITIES: Facility[] = [
  { id: 'f1', name: 'Gatil A', capacity: 20, isUnderMaintenance: false },
  { id: 'f2', name: 'Canil Sul', capacity: 40, isUnderMaintenance: false },
  { id: 'f3', name: 'Biotério Central', capacity: 100, isUnderMaintenance: true },
]

const INITIAL_STUDIES: Study[] = [
  {
    id: 's1',
    number: 'EST-2024-001',
    contractCode: 'CTR-24-001',
    ceua: 'CEUA-1234/24',
    allocatedSlots: 10,
    animalsTotal: 25,
    animalsMale: 15,
    animalsFemale: 10,
    facilityId: 'f1',
    status: 'Ativo',
    startDate: new Date().toISOString(),
    endDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
    investigator: 'Dra. Ana Silva',
  },
  {
    id: 's2',
    number: 'EST-2024-002',
    ceua: 'CEUA-9876/24',
    allocatedSlots: 30,
    animalsTotal: 30,
    animalsMale: 15,
    animalsFemale: 15,
    facilityId: 'f2',
    status: 'Planejado',
    startDate: null,
    endDate: null,
    investigator: 'Dr. Carlos Mendes',
  },
  {
    id: 's3',
    number: 'EST-2024-003',
    ceua: 'CEUA-5555/24',
    allocatedSlots: 5,
    animalsTotal: 10,
    animalsMale: 5,
    animalsFemale: 5,
    facilityId: 'f1',
    status: 'Concluído',
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString(),
    endDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(),
    conclusionDate: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString(),
    investigator: 'Dra. Silva',
  },
  {
    id: 's4',
    number: 'EST-2024-004',
    ceua: 'CEUA-1111/24',
    allocatedSlots: 20,
    animalsTotal: 20,
    animalsMale: 10,
    animalsFemale: 10,
    facilityId: 'f2',
    status: 'Pendente',
    startDate: null,
    endDate: null,
    investigator: 'Dra. Ana Silva',
  },
]

const DEFAULT_PERMISSIONS: UserPermissions = {
  viewReports: true,
  manageStudies: true,
  accessSeasonality: false,
  exportPdf: true,
  shareReports: true,
}

const REQUIRED_ADMIN: SystemUser = {
  id: 'admin-main',
  name: 'Sid Sossai',
  email: 'sidsossai@nowavet.com.br',
  phone: '+55 11 99999-9999',
  password: 'nwv20031511@',
  role: 'Manager',
  schedule: { isRestricted: false, allowedDays: [], startTime: '00:00', endTime: '23:59' },
  avatarUrl: 'https://img.usecurling.com/ppl/thumbnail?gender=male&seed=1',
  permissions: DEFAULT_PERMISSIONS,
}

const INITIAL_USERS: SystemUser[] = [REQUIRED_ADMIN]

const LEGACY_USERS_TO_REMOVE = ['admin@vetclinical.com', 'joao@vetclinical.com']

const INITIAL_CAPACITIES: MonthlyCapacity[] = [
  { id: 'c1', month: new Date().getMonth() + 1, year: new Date().getFullYear(), maxSlots: 50 },
  { id: 'c2', month: new Date().getMonth() + 2, year: new Date().getFullYear(), maxSlots: 80 },
]

const INITIAL_SETTINGS: GlobalSettings = {
  occupancyGoal: 80,
  smsPhone: '+55 11 99999-0000',
  enableSms: true,
  extremeUrgencyAlerts: true,
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined)

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const [facilities, setFacilities] = useState<Facility[]>(() => {
    const stored = localStorage.getItem('vetclinical_facilities')
    return stored ? JSON.parse(stored) : INITIAL_FACILITIES
  })

  const [studies, setStudies] = useState<Study[]>(() => {
    const stored = localStorage.getItem('vetclinical_studies')
    return stored ? JSON.parse(stored) : INITIAL_STUDIES
  })

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const stored = localStorage.getItem('vetclinical_auditLogs')
    return stored ? JSON.parse(stored) : []
  })

  const [syncQueue, setSyncQueue] = useState<{ action: string; entity: any }[]>(() => {
    const stored = localStorage.getItem('vetclinical_sync_queue')
    return stored ? JSON.parse(stored) : []
  })

  useEffect(() => {
    localStorage.setItem('vetclinical_facilities', JSON.stringify(facilities))
  }, [facilities])

  useEffect(() => {
    localStorage.setItem('vetclinical_studies', JSON.stringify(studies))
  }, [studies])

  useEffect(() => {
    localStorage.setItem('vetclinical_auditLogs', JSON.stringify(auditLogs))
  }, [auditLogs])

  useEffect(() => {
    localStorage.setItem('vetclinical_sync_queue', JSON.stringify(syncQueue))
  }, [syncQueue])

  const enqueueSync = (action: string, entity: any) => {
    if (!navigator.onLine) {
      setSyncQueue((prev) => [...prev, { action, entity }])
      toast.info('Modificação salva offline. Será sincronizada quando a conexão retornar.', {
        id: 'offline-toast-save',
      })
    }
  }

  const clearSyncQueue = () => setSyncQueue([])

  const [monthlyCapacities, setMonthlyCapacities] = useState<MonthlyCapacity[]>(() => {
    const stored = localStorage.getItem('vetclinical_capacities')
    return stored ? JSON.parse(stored) : INITIAL_CAPACITIES
  })

  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>(() => {
    const stored = localStorage.getItem('vetclinical_settings')
    return stored ? JSON.parse(stored) : INITIAL_SETTINGS
  })

  const [users, setUsers] = useState<SystemUser[]>(() => {
    const stored = localStorage.getItem('vetclinical_users')
    if (stored) {
      try {
        let parsed = JSON.parse(stored) as SystemUser[]
        // Remove old test mock credentials to comply with ACs
        parsed = parsed.filter((u) => !LEGACY_USERS_TO_REMOVE.includes(u.email))

        // Ensure primary admin is always present with the updated credentials
        const adminIndex = parsed.findIndex((u) => u.email === REQUIRED_ADMIN.email)
        if (adminIndex !== -1) {
          parsed[adminIndex].password = REQUIRED_ADMIN.password
          parsed[adminIndex].role = REQUIRED_ADMIN.role
        } else {
          parsed.push(REQUIRED_ADMIN)
        }
        return parsed
      } catch (e) {
        return INITIAL_USERS
      }
    }
    return INITIAL_USERS
  })

  useEffect(() => {
    localStorage.setItem('vetclinical_users', JSON.stringify(users))
  }, [users])

  useEffect(() => {
    localStorage.setItem('vetclinical_capacities', JSON.stringify(monthlyCapacities))
  }, [monthlyCapacities])

  useEffect(() => {
    localStorage.setItem('vetclinical_settings', JSON.stringify(globalSettings))
  }, [globalSettings])

  const [currentUser, setCurrentUser] = useState<SystemUser | null>(() => {
    const stored = localStorage.getItem('vetclinical_user')
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as SystemUser
        if (LEGACY_USERS_TO_REMOVE.includes(parsed.email)) {
          // Force logout of removed legacy accounts
          localStorage.removeItem('vetclinical_auth')
          localStorage.removeItem('vetclinical_user')
          return null
        }
        if (parsed.email === REQUIRED_ADMIN.email) {
          parsed.password = REQUIRED_ADMIN.password
          parsed.role = REQUIRED_ADMIN.role
        }
        return parsed
      } catch (e) {
        return null
      }
    }
    return null
  })

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const auth = localStorage.getItem('vetclinical_auth') === 'true'
    const storedUser = localStorage.getItem('vetclinical_user')
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as SystemUser
        if (LEGACY_USERS_TO_REMOVE.includes(parsed.email)) {
          return false
        }
      } catch (e) {
        return false
      }
    }
    return auth
  })

  const [currentUserRole, setCurrentUserRole] = useState<UserRole>(() => {
    const stored = localStorage.getItem('vetclinical_user')
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as SystemUser
        if (LEGACY_USERS_TO_REMOVE.includes(parsed.email)) {
          return 'Manager'
        }
        if (parsed.email === REQUIRED_ADMIN.email) {
          return REQUIRED_ADMIN.role
        }
        return parsed.role
      } catch (e) {
        return 'Manager'
      }
    }
    return 'Manager'
  })

  const hasPermission = (permission: keyof UserPermissions) => {
    if (currentUserRole === 'Manager') return true
    return !!currentUser?.permissions?.[permission]
  }

  const login = (email: string, password?: string) => {
    const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())

    if (!user || user.password !== password) {
      return false
    }

    setCurrentUser(user)
    setCurrentUserRole(user.role)
    setIsAuthenticated(true)

    localStorage.setItem('vetclinical_auth', 'true')
    localStorage.setItem('vetclinical_user', JSON.stringify(user))
    return true
  }

  const logout = () => {
    setCurrentUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('vetclinical_auth')
    localStorage.removeItem('vetclinical_user')
  }

  const logAction = (
    action: AuditLog['action'],
    entityType: AuditLog['entityType'],
    entityId: string,
    details: string,
    oldValue?: string,
    newValue?: string,
  ) => {
    setAuditLogs((prev) => [
      {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        userRole: currentUserRole,
        userName: currentUser?.name || 'Sistema',
        action,
        entityType,
        entityId,
        details,
        oldValue,
        newValue,
      },
      ...prev,
    ])
  }

  const updateGlobalSettings = (settings: Partial<GlobalSettings>) => {
    setGlobalSettings((prev) => {
      const updated = { ...prev, ...settings }
      logAction('UPDATE', 'Settings', 'global', 'Configurações globais atualizadas.')
      return updated
    })
  }

  const addFacility = (facility: Facility) => {
    setFacilities((prev) => [...prev, facility])
    logAction('CREATE', 'Facility', facility.id, `Instalação ${facility.name} criada.`)
    enqueueSync('ADD_FACILITY', facility)
  }

  const updateFacility = (facility: Facility) => {
    setFacilities((prev) => prev.map((f) => (f.id === facility.id ? facility : f)))
    logAction('UPDATE', 'Facility', facility.id, `Instalação ${facility.name} atualizada.`)
    enqueueSync('UPDATE_FACILITY', facility)
  }

  const deleteFacility = (id: string) => {
    const old = facilities.find((f) => f.id === id)
    setFacilities((prev) => prev.filter((f) => f.id !== id))
    if (old) {
      logAction('DELETE', 'Facility', id, `Instalação ${old.name} excluída.`)
      enqueueSync('DELETE_FACILITY', { id })
    }
  }

  const addToWaitlist = (facilityId: string, studyId: string) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id === facilityId) {
          const waitlist = f.waitlist || []
          if (!waitlist.find((w) => w.studyId === studyId)) {
            logAction('UPDATE', 'Facility', facilityId, `Estudo adicionado à fila de espera.`)
            enqueueSync('UPDATE_FACILITY', {
              ...f,
              waitlist: [...waitlist, { studyId, addedAt: new Date().toISOString() }],
            })
            return {
              ...f,
              waitlist: [...waitlist, { studyId, addedAt: new Date().toISOString() }],
            }
          }
        }
        return f
      }),
    )
  }

  const removeFromWaitlist = (facilityId: string, studyId: string) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id === facilityId) {
          logAction('UPDATE', 'Facility', facilityId, `Estudo removido da fila de espera.`)
          const newFacility = {
            ...f,
            waitlist: (f.waitlist || []).filter((w) => w.studyId !== studyId),
          }
          enqueueSync('UPDATE_FACILITY', newFacility)
          return newFacility
        }
        return f
      }),
    )
  }

  const addStudy = (study: Study) => {
    setStudies((prev) => [...prev, study])
    logAction(
      'CREATE',
      'Study',
      study.id,
      `Estudo ${study.number || study.contractCode || study.ceua} criado.`,
    )
    enqueueSync('ADD_STUDY', study)
  }

  const updateStudy = (study: Study) => {
    setStudies((prev) => prev.map((s) => (s.id === study.id ? study : s)))
    logAction(
      'UPDATE',
      'Study',
      study.id,
      `Estudo ${study.number || study.contractCode || study.ceua} atualizado.`,
    )
    enqueueSync('UPDATE_STUDY', study)
  }

  const deleteStudy = (id: string) => {
    const old = studies.find((s) => s.id === id)
    setStudies((prev) => prev.filter((s) => s.id !== id))
    if (old) {
      logAction(
        'DELETE',
        'Study',
        id,
        `Estudo ${old.number || old.contractCode || old.ceua} excluído.`,
      )
      enqueueSync('DELETE_STUDY', { id })
    }
  }

  const addUser = (user: SystemUser) => {
    setUsers((prev) => [...prev, user])
    logAction('CREATE', 'User', user.id, `Usuário ${user.name} criado.`)
  }

  const updateUser = (user: SystemUser) => {
    setUsers((prev) => prev.map((u) => (u.id === user.id ? user : u)))
    if (currentUser?.id === user.id) {
      setCurrentUser(user)
      localStorage.setItem('vetclinical_user', JSON.stringify(user))
    }
    logAction('UPDATE', 'User', user.id, `Usuário ${user.name} atualizado.`)
  }

  const deleteUser = (id: string) => {
    const old = users.find((u) => u.id === id)
    setUsers((prev) => prev.filter((u) => u.id !== id))
    if (old) logAction('DELETE', 'User', id, `Usuário ${old.name} excluído.`)
  }

  const setMonthlyCapacity = (capacity: MonthlyCapacity) => {
    setMonthlyCapacities((prev) => {
      const existing = prev.find((c) => c.month === capacity.month && c.year === capacity.year)
      if (existing) {
        logAction(
          'UPDATE',
          'Capacity',
          existing.id,
          `Capacidade de ${capacity.month}/${capacity.year} alterada para ${capacity.maxSlots}.`,
        )
        return prev.map((c) => (c.id === existing.id ? { ...capacity, id: existing.id } : c))
      }
      const newCapacity = { ...capacity, id: Math.random().toString(36).substring(7) }
      logAction(
        'CREATE',
        'Capacity',
        newCapacity.id,
        `Capacidade de ${capacity.month}/${capacity.year} definida como ${capacity.maxSlots}.`,
      )
      return [...prev, newCapacity]
    })
  }

  return (
    <AppStoreContext.Provider
      value={{
        facilities,
        studies,
        auditLogs,
        users,
        monthlyCapacities,
        globalSettings,
        currentUserRole,
        setCurrentUserRole,
        isAuthenticated,
        currentUser,
        login,
        logout,
        hasPermission,
        addFacility,
        updateFacility,
        deleteFacility,
        addToWaitlist,
        removeFromWaitlist,
        addStudy,
        updateStudy,
        deleteStudy,
        addUser,
        updateUser,
        deleteUser,
        setMonthlyCapacity,
        updateGlobalSettings,
        clearSyncQueue,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  )
}

export default function useAppStore() {
  const context = useContext(AppStoreContext)
  if (!context) throw new Error('useAppStore must be used within an AppStoreProvider')
  return context
}
