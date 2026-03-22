import useAppStore from '@/stores/useAppStore'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'

export default function AuditLogs() {
  const { auditLogs, currentUserRole } = useAppStore()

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
              {auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    Nenhum log encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-muted/10">
                    <TableCell className="whitespace-nowrap font-medium">
                      {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss')}
                    </TableCell>
                    <TableCell>{log.userRole}</TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell>
                      {log.entityType} ({log.entityId})
                    </TableCell>
                    <TableCell className="max-w-xs truncate" title={log.details}>
                      {log.details}
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate text-xs text-muted-foreground"
                      title={log.oldValue || '-'}
                    >
                      {log.oldValue || '-'}
                    </TableCell>
                    <TableCell
                      className="max-w-[150px] truncate text-xs text-muted-foreground"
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
