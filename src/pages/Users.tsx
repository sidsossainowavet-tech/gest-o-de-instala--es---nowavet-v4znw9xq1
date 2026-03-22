import { UserManagement } from '@/components/settings/UserManagement'
import useAppStore from '@/stores/useAppStore'

export default function Users() {
  const { currentUserRole } = useAppStore()

  if (currentUserRole !== 'Manager') {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Acesso negado. Apenas Administradores podem visualizar e gerenciar usuários.
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Gestão de Usuários
        </h1>
        <p className="text-muted-foreground mt-1">
          Gerencie os colaboradores da clínica, seus papéis e permissões de acesso.
        </p>
      </div>

      <UserManagement />
    </div>
  )
}
