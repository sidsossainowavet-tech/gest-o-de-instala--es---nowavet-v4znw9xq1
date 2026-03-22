import { useMemo } from 'react'
import { AlertTriangle, CheckCircle2, Building2 } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { isStudyActiveOrQuarantined } from '@/lib/facility-utils'

export function CriticalOccupancyWidget() {
  const { facilities, studies } = useAppStore()

  const criticalFacilities = useMemo(() => {
    return facilities
      .map((facility) => {
        const occupied = studies
          .filter((s) => s.facilityId === facility.id && isStudyActiveOrQuarantined(s))
          .reduce((acc, s) => acc + s.animalsTotal, 0)

        const capacity = facility.isUnderMaintenance ? 0 : facility.capacity
        const perc = capacity > 0 ? Math.round((occupied / capacity) * 100) : occupied > 0 ? 100 : 0

        return { facility, occupied, capacity, perc }
      })
      .filter((f) => f.perc >= 90)
      .sort((a, b) => b.perc - a.perc)
  }, [facilities, studies])

  return (
    <Card
      className={cn(
        'transition-colors',
        criticalFacilities.length > 0
          ? 'border-destructive/50 bg-destructive/5'
          : 'border-emerald-200 bg-emerald-50/30',
      )}
    >
      <CardHeader className="pb-3">
        <CardTitle
          className={cn(
            'flex items-center text-lg',
            criticalFacilities.length > 0 ? 'text-destructive' : 'text-emerald-700',
          )}
        >
          {criticalFacilities.length > 0 ? (
            <AlertTriangle className="mr-2 h-5 w-5" />
          ) : (
            <CheckCircle2 className="mr-2 h-5 w-5" />
          )}
          Monitoramento de Ocupação Crítica
        </CardTitle>
        <CardDescription
          className={criticalFacilities.length > 0 ? 'text-destructive/70' : 'text-emerald-700/70'}
        >
          Identificação proativa de estruturas físicas operando com 90% ou mais de sua capacidade
          máxima.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {criticalFacilities.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-100/50 p-3 rounded-md border border-emerald-200/50">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <p>
              Todas as instalações estão operando dentro de limites seguros de ocupação no momento
              (abaixo de 90%).
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {criticalFacilities.map(({ facility, occupied, capacity, perc }) => (
              <div
                key={facility.id}
                className="flex items-center justify-between p-3 rounded-md border border-destructive/30 bg-destructive/10 hover:bg-destructive/20 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Building2 className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-destructive leading-none">
                      {facility.name}
                    </span>
                    <span className="text-xs text-destructive/80 mt-1.5">{perc}% ocupado</span>
                  </div>
                </div>
                <Badge variant="destructive" className="font-mono text-xs shadow-sm">
                  {occupied} / {capacity} vagas
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
