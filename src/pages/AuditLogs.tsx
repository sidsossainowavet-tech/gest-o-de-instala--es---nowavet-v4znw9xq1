import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { format, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns'

export default function AuditLogs() {
  const { auditLogs, currentUserRole } = useAppStore()

  const [actionFilter, setActionFilter] = useState('ALL')
  const [searchUser, setSearchUser] = useState('')
  const [startDate, setStartDate] = useState<Date>()
  const [endDate, setEndDate] = useState<Date>()

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false
      if (searchUser) {
        const s = searchUser.toLowerCase()
        if (!log.userName?.toLowerCase().includes(s) && !log.userRole.toLowerCase().includes(s))
          return false
      }
      if (startDate && endDate) {
        const d = parseISO(log.timestamp)
        if (!isWithinInterval(d, { start: startOfDay(startDate), end: endOfDay(endDate) }))
          return false
      }
      return true
    })
  }, [auditLogs, actionFilter, searchUser, startDate, endDate])

  if (currentUserRole !== 'Manager') {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Acesso negado. Apenas Managers podem visualizar logs de auditoria.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Histórico de Auditoria
        </h1>
        <p className="text-muted-foreground mt-1">
          Registro de todas as modificações em estudos e instalações no sistema.
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b">
          <div className="flex flex-col sm:flex-row items-end gap-4">
            <div className="space-y-2 flex-1 w-full">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome do usuário ou papel..."
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2 w-full sm:w-[160px]">
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Ação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todas as Ações</SelectItem>
                  <SelectItem value="CREATE">Criação</SelectItem>
                  <SelectItem value="UPDATE">Atualização</SelectItem>
                  <SelectItem value="DELETE">Exclusão</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto">
              <DatePicker date={startDate} setDate={setStartDate} className="w-full sm:w-[140px]" />
              <DatePicker date={endDate} setDate={setEndDate} className="w-full sm:w-[140px]" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted/20">
              <TableRow>
                <TableHead>Data / Hora</TableHead>
                <TableHead>Usuário</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Entidade</TableHead>
                <TableHead>Detalhes</TableHead>
                <TableHead>Valor Anterior</TableHead>
                <TableHead>Novo Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-12">
                    Nenhum log encontrado para os filtros atuais.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-muted/10">
                    <TableCell className="whitespace-nowrap font-medium text-xs">
                      {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss')}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{log.userName || log.userRole}</div>
                      <div className="text-[10px] text-muted-foreground">{log.userRole}</div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-[10px] font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground ${log.action === 'DELETE' ? 'bg-destructive/10 text-destructive' : ''}`}
                      >
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.entityType}{' '}
                      <span className="text-xs text-muted-foreground">({log.entityId})</span>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm" title={log.details}>
                      {log.details}
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate text-[10px] text-muted-foreground font-mono"
                      title={log.oldValue || '-'}
                    >
                      {log.oldValue || '-'}
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate text-[10px] text-muted-foreground font-mono"
                      title={log.newValue || '-'}
                    >
                      {log.newValue || '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
