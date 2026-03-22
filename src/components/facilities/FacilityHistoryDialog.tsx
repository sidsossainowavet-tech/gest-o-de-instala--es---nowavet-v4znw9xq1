import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Facility } from '@/lib/types'
import useAppStore from '@/stores/useAppStore'
import { format } from 'date-fns'

interface Props {
  facility: Facility | null
  onOpenChange: (open: boolean) => void
}

export function FacilityHistoryDialog({ facility, onOpenChange }: Props) {
  const { auditLogs } = useAppStore()

  if (!facility) return null

  const logs = auditLogs.filter(
    (log) => log.entityType === 'Facility' && log.entityId === facility.id,
  )

  const parseJSON = (str?: string) => {
    try {
      return str ? JSON.parse(str) : null
    } catch {
      return null
    }
  }

  return (
    <Dialog open={!!facility} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Histórico: {facility.name}</DialogTitle>
          <DialogDescription>Registro de auditoria para a instalação.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[400px] rounded-md border p-4">
          {logs.length === 0 ? (
            <div className="text-sm text-center py-8 text-muted-foreground">
              Nenhum registro encontrado.
            </div>
          ) : (
            <div className="space-y-6">
              {logs.map((log) => {
                const oldVals = parseJSON(log.oldValue)
                const newVals = parseJSON(log.newValue)

                return (
                  <div
                    key={log.id}
                    className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-full before:w-px before:bg-border last:before:hidden"
                  >
                    <div className="absolute left-1 top-2 h-2 w-2 rounded-full bg-primary ring-4 ring-background" />
                    <div className="text-sm">
                      <div className="font-semibold">
                        {log.action === 'CREATE'
                          ? 'Criação'
                          : log.action === 'UPDATE'
                            ? 'Atualização'
                            : 'Exclusão'}
                      </div>
                      <div className="text-muted-foreground text-xs mb-2">
                        {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm')} por Usuário (
                        {log.userRole})
                      </div>
                      <div className="bg-muted rounded-md p-3 text-xs space-y-1">
                        <p>{log.details}</p>
                        {oldVals && newVals && (
                          <div className="grid grid-cols-2 gap-4 mt-2 pt-2 border-t border-border/50">
                            <div>
                              <span className="font-medium text-muted-foreground">Antes:</span>
                              <div className="mt-1">
                                {oldVals.capacity !== undefined && (
                                  <div>Capacidade: {oldVals.capacity}</div>
                                )}
                                {oldVals.isUnderMaintenance !== undefined && (
                                  <div>
                                    Manutenção: {oldVals.isUnderMaintenance ? 'Sim' : 'Não'}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <span className="font-medium text-muted-foreground">Depois:</span>
                              <div className="mt-1">
                                {newVals.capacity !== undefined && (
                                  <div
                                    className={
                                      oldVals.capacity !== newVals.capacity
                                        ? 'text-primary font-medium'
                                        : ''
                                    }
                                  >
                                    Capacidade: {newVals.capacity}
                                  </div>
                                )}
                                {newVals.isUnderMaintenance !== undefined && (
                                  <div
                                    className={
                                      oldVals.isUnderMaintenance !== newVals.isUnderMaintenance
                                        ? 'text-primary font-medium'
                                        : ''
                                    }
                                  >
                                    Manutenção: {newVals.isUnderMaintenance ? 'Sim' : 'Não'}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
