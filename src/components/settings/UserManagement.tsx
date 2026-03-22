import { useState } from 'react'
import { Plus, Edit2, Trash2, Clock } from 'lucide-react'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'
import { SystemUser } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { UserFormDialog } from './UserFormDialog'
import { cn } from '@/lib/utils'

export function UserManagement() {
  const { users, addUser, updateUser, deleteUser } = useAppStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null)

  const handleAdd = () => {
    setEditingUser(null)
    setDialogOpen(true)
  }

  const handleEdit = (user: SystemUser) => {
    setEditingUser(user)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este usuário?')) {
      deleteUser(id)
      toast.success('Usuário removido com sucesso.')
    }
  }

  const handleSave = (data: any) => {
    if (!editingUser && users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      toast.error('Este e-mail já está em uso por outro usuário.')
      return
    }

    if (
      editingUser &&
      users.some(
        (u) => u.id !== editingUser.id && u.email.toLowerCase() === data.email.toLowerCase(),
      )
    ) {
      toast.error('Este e-mail já está em uso por outro usuário.')
      return
    }

    const { confirmPassword, ...userData } = data

    const payload: SystemUser = {
      id: editingUser ? editingUser.id : Math.random().toString(36).substring(7),
      ...userData,
    }

    if (editingUser && !data.password) {
      payload.password = editingUser.password
    }

    if (editingUser) {
      updateUser(payload)
      toast.success(`Os dados de ${payload.name} foram salvos com sucesso.`)
    } else {
      addUser(payload)
      toast.success(`Usuário cadastrado com sucesso. ${payload.name} já pode acessar o sistema.`)
    }
    setDialogOpen(false)
  }

  const getAccessStatus = (schedule: SystemUser['schedule']) => {
    if (!schedule.isRestricted) {
      return {
        label: 'Acesso Irrestrito',
        indicator: 'bg-emerald-500',
        summary: 'Sempre Permitido',
      }
    }
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    const isAllowedNow =
      schedule.allowedDays.includes(now.getDay()) &&
      time >= schedule.startTime &&
      time <= schedule.endTime
    const summary = `${schedule.allowedDays.length} dias, ${schedule.startTime} - ${schedule.endTime}`

    if (!isAllowedNow) {
      return { label: 'Fora do Horário', indicator: 'bg-destructive', summary }
    }
    return { label: 'No Horário', indicator: 'bg-emerald-500', summary }
  }

  const roleMap: Record<string, string> = {
    Manager: 'Administrador',
    Viewer: 'Apenas Leitura',
    Researcher: 'Pesquisador',
    Technician: 'Técnico',
    Intern: 'Estagiário',
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Controle de Acessos</CardTitle>
          <CardDescription>
            Gerencie contas de usuários, contatos e permissões de horário de acesso.
          </CardDescription>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" /> Novo Usuário
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50/50 dark:bg-muted/20">
            <TableRow>
              <TableHead>Colaborador</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Restrição de Horário</TableHead>
              <TableHead>Status Atual</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Nenhum usuário cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const status = getAccessStatus(user.schedule)
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border border-border">
                          {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                          <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {user.name}
                          </div>
                          {user.phone && (
                            <div className="text-[10px] text-emerald-600 mt-0.5">{user.phone}</div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-slate-50 font-medium">
                        {roleMap[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                        {status.summary}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <span className={cn('h-2 w-2 rounded-full', status.indicator)} />
                        {status.label}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(user)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => handleDelete(user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      <UserFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editingUser}
        onSave={handleSave}
      />
    </Card>
  )
}
