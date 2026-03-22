import { Pencil, Trash2, History, TrendingUp, TrendingDown, ListOrdered } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { Facility } from '@/lib/types'
import { getFacilityStats } from '@/lib/facility-utils'

interface Props {
  onEdit: (f: Facility) => void
  onHistory: (f: Facility) => void
  onDelete: (id: string) => void
  onWaitlist: (f: Facility) => void
}

export function FacilityTable({ onEdit, onHistory, onDelete, onWaitlist }: Props) {
  const { facilities, studies, currentUserRole, updateFacility } = useAppStore()

  return (
    <div className="border rounded-md bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Instalação</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[300px]">Ocupação</TableHead>
            {currentUserRole === 'Manager' && (
              <TableHead className="text-center">Manutenção</TableHead>
            )}
            {currentUserRole === 'Manager' && <TableHead className="text-right">Ações</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {facilities.map((facility) => {
            const stats = getFacilityStats(facility, studies)
            const hasWaitlist = (facility.waitlist?.length || 0) > 0

            return (
              <TableRow
                key={facility.id}
                className={stats.isBlocked ? 'bg-destructive/5 hover:bg-destructive/10' : ''}
              >
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {facility.name}
                    {stats.suggestion?.type === 'increase' && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <TrendingUp className="h-4 w-4 text-amber-500" />
                        </TooltipTrigger>
                        <TooltipContent>{stats.suggestion.text}</TooltipContent>
                      </Tooltip>
                    )}
                    {stats.suggestion?.type === 'decrease' && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <TrendingDown className="h-4 w-4 text-blue-500" />
                        </TooltipTrigger>
                        <TooltipContent>{stats.suggestion.text}</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5 flex-wrap">
                    <Badge
                      variant={
                        facility.isUnderMaintenance
                          ? 'destructive'
                          : stats.isBlocked
                            ? 'destructive'
                            : 'secondary'
                      }
                    >
                      {facility.isUnderMaintenance
                        ? 'Manutenção'
                        : stats.isBlocked
                          ? 'Lotado'
                          : 'Disponível'}
                    </Badge>
                    {stats.quarantinedSlots > 0 && (
                      <Badge variant="outline" className="text-amber-600 border-amber-300">
                        Quarentena ({stats.quarantinedSlots})
                      </Badge>
                    )}
                    {hasWaitlist && (
                      <Badge
                        variant="outline"
                        className="text-blue-600 border-blue-300 bg-blue-50/50"
                      >
                        Fila: {facility.waitlist?.length}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress
                      value={stats.perc}
                      className={`h-2 flex-1 ${stats.isBlocked ? '[&>div]:bg-destructive' : ''}`}
                    />
                    <span className="text-xs font-medium text-muted-foreground whitespace-nowrap min-w-[90px] text-right">
                      {stats.occupied} / {facility.capacity} vagas
                    </span>
                  </div>
                </TableCell>
                {currentUserRole === 'Manager' && (
                  <TableCell className="text-center">
                    <Switch
                      checked={!!facility.isUnderMaintenance}
                      onCheckedChange={(v) =>
                        updateFacility({ ...facility, isUnderMaintenance: v })
                      }
                    />
                  </TableCell>
                )}
                {currentUserRole === 'Manager' && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {(stats.quarantinedCount > 0 || hasWaitlist) && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-blue-600"
                              onClick={() => onWaitlist(facility)}
                            >
                              <ListOrdered className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Fila de Espera</TooltipContent>
                        </Tooltip>
                      )}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => onHistory(facility)}>
                            <History className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Histórico</TooltipContent>
                      </Tooltip>
                      <Button variant="ghost" size="icon" onClick={() => onEdit(facility)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => onDelete(facility.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
