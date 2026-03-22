import { Users, Trash2, Pencil, History, TrendingUp, TrendingDown, ListOrdered } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Facility } from '@/lib/types'
import { getFacilityStats } from '@/lib/facility-utils'

interface Props {
  onEdit: (f: Facility) => void
  onHistory: (f: Facility) => void
  onDelete: (id: string) => void
  onWaitlist: (f: Facility) => void
}

export function FacilityGrid({ onEdit, onHistory, onDelete, onWaitlist }: Props) {
  const { facilities, studies, currentUserRole, updateFacility } = useAppStore()

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {facilities.map((facility) => {
        const stats = getFacilityStats(facility, studies)
        const hasWaitlist = (facility.waitlist?.length || 0) > 0

        return (
          <Card
            key={facility.id}
            className={stats.isBlocked ? 'border-destructive/50 bg-destructive/5' : ''}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-lg flex items-center gap-2">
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
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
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
                        ? 'Em Manutenção'
                        : stats.isBlocked
                          ? 'Lotado'
                          : 'Disponível'}
                    </Badge>
                    {stats.quarantinedSlots > 0 && (
                      <Badge variant="outline" className="text-amber-600 border-amber-300">
                        {stats.quarantinedSlots} em quarentena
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
                </div>
                {currentUserRole === 'Manager' && (
                  <div className="flex gap-1">
                    {(stats.quarantinedCount > 0 || hasWaitlist) && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-600"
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
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => onHistory(facility)}
                        >
                          <History className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Histórico</TooltipContent>
                    </Tooltip>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground"
                      onClick={() => onEdit(facility)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => onDelete(facility.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ocupação</span>
                    <span className="font-medium">{stats.perc}%</span>
                  </div>
                  <Progress
                    value={stats.perc}
                    className={`h-2 ${stats.isBlocked ? '[&>div]:bg-destructive' : ''}`}
                  />
                  <div className="text-xs text-center text-muted-foreground mt-1">
                    {stats.occupied} / {facility.capacity} vagas
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Animais Ativos</span>
                    <div className="flex items-center font-medium">
                      <Users className="mr-2 h-4 w-4 text-primary" />
                      {stats.occupied - stats.quarantinedSlots}
                    </div>
                  </div>
                  {currentUserRole === 'Manager' && (
                    <div className="flex flex-col items-end space-y-1">
                      <Label
                        className="text-xs text-muted-foreground cursor-pointer"
                        htmlFor={`maint-${facility.id}`}
                      >
                        Manutenção
                      </Label>
                      <Switch
                        id={`maint-${facility.id}`}
                        checked={!!facility.isUnderMaintenance}
                        onCheckedChange={(v) =>
                          updateFacility({ ...facility, isUnderMaintenance: v })
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
