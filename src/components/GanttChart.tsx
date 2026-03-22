import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Facility, Study } from '@/lib/types'
import { cn } from '@/lib/utils'

interface GanttChartProps {
  facilities: Facility[]
  studies: Study[]
}

export function GanttChart({ facilities, studies }: GanttChartProps) {
  const [statusFilter, setStatusFilter] = useState('all')
  const [investigatorFilter, setInvestigatorFilter] = useState('all')
  const [facilityFilter, setFacilityFilter] = useState('all')

  const investigators = useMemo(
    () => Array.from(new Set(studies.map((s) => s.investigator))),
    [studies],
  )

  const filteredStudies = useMemo(() => {
    return studies.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false
      if (investigatorFilter !== 'all' && s.investigator !== investigatorFilter) return false
      if (facilityFilter !== 'all' && s.facilityId !== facilityFilter) return false
      return true
    })
  }, [studies, statusFilter, investigatorFilter, facilityFilter])

  const { startDate, totalMs, months } = useMemo(() => {
    const today = new Date()
    const start = new Date(today.getFullYear(), today.getMonth(), 1)
    const end = new Date(today.getFullYear(), today.getMonth() + 6, 0)

    const m = []
    for (let i = 0; i < 6; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1)
      m.push(d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }))
    }

    return {
      startDate: start,
      totalMs: end.getTime() - start.getTime(),
      months: m,
    }
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cronograma de Estudos (Gantt)</CardTitle>
        <CardDescription>
          Visualização de alocação de vagas e duração dos estudos (Próximos 6 meses).
        </CardDescription>
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="Planejado">Planejado</SelectItem>
              <SelectItem value="Ativo">Ativo</SelectItem>
              <SelectItem value="Concluído">Concluído</SelectItem>
            </SelectContent>
          </Select>

          <Select value={facilityFilter} onValueChange={setFacilityFilter}>
            <SelectTrigger className="w-full sm:w-[220px]">
              <SelectValue placeholder="Estrutura Física" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as Instalações (Todos)</SelectItem>
              {facilities.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={investigatorFilter} onValueChange={setInvestigatorFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Pesquisador" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos Pesquisadores</SelectItem>
              {investigators.map((i) => (
                <SelectItem key={i} value={i}>
                  {i}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative border rounded-md bg-background overflow-x-auto">
          <div className="min-w-[600px]">
            <div className="flex border-b bg-muted/30">
              <div className="w-32 sm:w-48 shrink-0 p-3 text-sm font-medium border-r">
                Instalação
              </div>
              <div className="flex-1 flex">
                {months.map((m) => (
                  <div
                    key={m}
                    className="flex-1 p-2 text-xs text-center border-r last:border-0 font-medium text-muted-foreground"
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>
            <div className="divide-y">
              {facilities
                .filter((f) => facilityFilter === 'all' || f.id === facilityFilter)
                .map((facility) => {
                  const facilityStudies = filteredStudies.filter(
                    (s) => s.facilityId === facility.id,
                  )

                  return (
                    <div key={facility.id} className="flex group">
                      <div className="w-32 sm:w-48 shrink-0 p-3 border-r bg-muted/10 flex flex-col justify-center">
                        <div className="font-semibold text-sm line-clamp-1">{facility.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {facility.isUnderMaintenance ? (
                            <span className="text-destructive font-medium">
                              Manutenção (0 vagas)
                            </span>
                          ) : (
                            <span>Capacidade: {facility.capacity}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex-1 relative min-h-[60px] py-3">
                        <div className="absolute inset-0 flex pointer-events-none">
                          {months.map((_, i) => (
                            <div
                              key={i}
                              className="flex-1 border-r last:border-0 border-border/40"
                            />
                          ))}
                        </div>
                        <div className="relative h-full flex flex-col gap-2 px-1 z-10">
                          {facilityStudies.length === 0 && (
                            <div className="text-xs text-muted-foreground italic px-2">
                              Nenhum estudo no período.
                            </div>
                          )}
                          {facilityStudies.map((study) => {
                            if (study.status === 'Rejeitado' || study.status === 'Pendente')
                              return null

                            const start = study.startDate
                              ? new Date(study.startDate)
                              : new Date(Date.now() + 86400000 * 5) // Fallback for display

                            let end = study.endDate
                              ? new Date(study.endDate)
                              : new Date(start.getTime() + 86400000 * 30) // Fallback

                            if (study.status === 'Concluído' && study.conclusionDate) {
                              end = new Date(study.conclusionDate)
                            }

                            const startMs = start.getTime() - startDate.getTime()
                            const endMs = end.getTime() - startDate.getTime()

                            if (endMs < 0 || startMs > totalMs) return null

                            const leftP = Math.max(0, (startMs / totalMs) * 100)
                            const rightP = Math.min(100, (endMs / totalMs) * 100)
                            const widthP = Math.max(0.5, rightP - leftP)

                            return (
                              <Tooltip key={study.id} delayDuration={100}>
                                <TooltipTrigger asChild>
                                  <div
                                    className={cn(
                                      'h-7 rounded-sm text-[10px] sm:text-xs font-medium text-primary-foreground flex items-center px-2 cursor-pointer whitespace-nowrap overflow-hidden transition-all hover:brightness-110 shadow-sm',
                                      study.status === 'Ativo'
                                        ? 'bg-blue-600 dark:bg-blue-500'
                                        : study.status === 'Planejado'
                                          ? 'bg-amber-500 dark:bg-amber-600'
                                          : 'bg-emerald-600 dark:bg-emerald-500',
                                    )}
                                    style={{ marginLeft: `${leftP}%`, width: `${widthP}%` }}
                                  >
                                    <span className="truncate">
                                      {study.number} ({study.allocatedSlots || study.animalsTotal}v)
                                    </span>
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent side="top" className="z-[100] max-w-[250px]">
                                  <div className="text-xs space-y-1.5 p-1">
                                    <p className="font-bold text-sm border-b pb-1.5 mb-1.5">
                                      {study.number}
                                    </p>
                                    <p>
                                      <span className="font-semibold text-muted-foreground">
                                        Status:
                                      </span>{' '}
                                      {study.status}
                                    </p>
                                    <p>
                                      <span className="font-semibold text-muted-foreground">
                                        Pesquisador:
                                      </span>{' '}
                                      {study.investigator}
                                    </p>
                                    <p>
                                      <span className="font-semibold text-muted-foreground">
                                        Vagas:
                                      </span>{' '}
                                      {study.allocatedSlots || study.animalsTotal} /{' '}
                                      {facility.isUnderMaintenance ? 0 : facility.capacity}
                                    </p>
                                    <p>
                                      <span className="font-semibold text-muted-foreground">
                                        Início:
                                      </span>{' '}
                                      {start.toLocaleDateString('pt-BR')}
                                    </p>
                                    <p>
                                      <span className="font-semibold text-muted-foreground">
                                        Fim:
                                      </span>{' '}
                                      {end.toLocaleDateString('pt-BR')}
                                    </p>
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 mt-4 text-xs justify-center sm:justify-start">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-amber-500" /> Planejado
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-blue-600" /> Ativo
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-emerald-600" /> Concluído
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
