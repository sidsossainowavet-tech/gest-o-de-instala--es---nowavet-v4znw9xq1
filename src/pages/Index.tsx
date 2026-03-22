import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Plus,
  CheckCircle2,
  AlertCircle,
  CalendarClock,
  Building2,
  MessageCircle,
} from 'lucide-react'
import { addDays, isAfter, isBefore, format, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'

import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { WhatsAppDispatchDialog } from '@/components/dashboard/WhatsAppDispatchDialog'
import { isStudyActiveOrQuarantined } from '@/lib/facility-utils'

export default function Index() {
  const { studies, facilities } = useAppStore()
  const [waOpen, setWaOpen] = useState(false)

  const metrics = useMemo(() => {
    const activeStudies = studies.filter((s) => s.status === 'Ativo')
    const occupyingStudies = studies.filter((s) => isStudyActiveOrQuarantined(s))

    const totalCapacity = facilities.reduce((acc, f) => acc + f.capacity, 0)
    const occupiedCapacity = occupyingStudies.reduce((acc, s) => acc + s.animalsTotal, 0)

    return {
      activeCount: activeStudies.length,
      occupancyPercentage:
        totalCapacity > 0 ? Math.round((occupiedCapacity / totalCapacity) * 100) : 0,
      freeSlots: Math.max(0, totalCapacity - occupiedCapacity),
    }
  }, [studies, facilities])

  const upcomingMilestones = useMemo(() => {
    const today = startOfDay(new Date())
    const nextWeek = addDays(today, 7)

    const events = studies
      .filter((s) => s.status === 'Ativo' && s.d0Date)
      .flatMap((study) =>
        study.milestones.map((m) => {
          const mDate = addDays(new Date(study.d0Date!), m.dayOffset)
          return { study, milestone: m, date: mDate }
        }),
      )
      .filter((e) => isAfter(e.date, addDays(today, -1)) && isBefore(e.date, nextWeek))
      .sort((a, b) => a.date.getTime() - b.date.getTime())

    return events.slice(0, 5)
  }, [studies])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Visão Geral
          </h1>
          <p className="text-muted-foreground mt-1">Bem-vindo ao VetClinical Scheduler.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 hover:text-emerald-700"
            onClick={() => setWaOpen(true)}
          >
            <MessageCircle className="mr-2 h-4 w-4" /> Notificar Equipe
          </Button>
          <Button variant="outline" asChild className="hidden sm:inline-flex">
            <Link to="/instalacoes">Nova Instalação</Link>
          </Button>
          <Button asChild>
            <Link to="/estudos">
              <Plus className="mr-2 h-4 w-4" /> Novo Estudo
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Estudos Ativos
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Em andamento nas instalações</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Capacidade Ocupada
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.occupancyPercentage}%</div>
            <Progress value={metrics.occupancyPercentage} className="h-2 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Vagas Disponíveis
            </CardTitle>
            <Building2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.freeSlots}</div>
            <p className="text-xs text-muted-foreground mt-1">Animais que podem ser alocados</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Milestones Próximos (7 dias)</CardTitle>
            <CardDescription>Eventos experimentais agendados para esta semana.</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingMilestones.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">Nenhum evento próximo.</div>
            ) : (
              <div className="space-y-4">
                {upcomingMilestones.map((event, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 border-b last:border-0 pb-4 last:pb-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-1 w-full">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{event.study.number}</span>
                        <span className="text-sm font-medium text-primary">
                          D
                          {event.milestone.dayOffset >= 0
                            ? `+${event.milestone.dayOffset}`
                            : event.milestone.dayOffset}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">{event.milestone.label}</span>
                      <span className="text-xs text-slate-500 mt-1">
                        {format(event.date, "EEEE, dd 'de' MMMM", { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Ocupação por Instalação</CardTitle>
            <CardDescription>Acompanhamento em tempo real das vagas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {facilities.map((facility) => {
              const occupied = studies
                .filter((s) => s.facilityId === facility.id && isStudyActiveOrQuarantined(s))
                .reduce((acc, s) => acc + s.animalsTotal, 0)
              const perc =
                facility.capacity > 0 ? Math.round((occupied / facility.capacity) * 100) : 0
              const isFull = perc >= 100

              return (
                <div key={facility.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{facility.name}</span>
                      {isFull && (
                        <Badge variant="destructive" className="h-5 text-[10px]">
                          Lotado
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {occupied} / {facility.capacity}
                    </span>
                  </div>
                  <Progress
                    value={perc}
                    className={`h-2 ${isFull ? '[&>div]:bg-destructive' : ''}`}
                  />
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <WhatsAppDispatchDialog open={waOpen} onOpenChange={setWaOpen} />
    </div>
  )
}
