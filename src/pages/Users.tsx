import { UserManagement } from '@/components/settings/UserManagement'
import useAppStore from '@/stores/useAppStore'

export default function Users() {
  const { currentUser } = useAppStore()

  if (currentUser?.email !== 'sidsossai@nowavet.com.br') {
    return (
      <div className="p-8 text-center text-muted-foreground animate-fade-in">
        Acesso negado. Apenas o administrador master (sidsossai@nowavet.com.br) pode visualizar e
        gerenciar usuários.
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
          Área administrativa dedicada para registro de colaboradores e delegação de acessos da
          equipe.
        </p>
      </div>

      <UserManagement />
    </div>
  )
}
