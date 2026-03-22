import { useState, useMemo } from 'react'
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isToday,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import useAppStore from '@/stores/useAppStore'
import { isStudyActiveOnDate } from '@/lib/facility-utils'
import { cn } from '@/lib/utils'

export default function AvailabilityCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const { facilities, studies } = useAppStore()

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth))
    const end = endOfWeek(endOfMonth(currentMonth))
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

  return (
    <div className="space-y-6 animate-fade-in flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <CalendarIcon className="h-7 w-7 text-primary" />
            Calendário de Disponibilidade
          </h1>
          <p className="text-muted-foreground mt-1">
            Visualização diária da disponibilidade de vagas físicas por instalação.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-background border rounded-md p-1 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="w-36 text-center font-semibold capitalize text-sm">
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="flex-1 shadow-sm overflow-hidden flex flex-col">
        <CardContent className="p-0 flex flex-col flex-1">
          <div className="grid grid-cols-7 border-b bg-slate-50/50 dark:bg-muted/20">
            {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((d) => (
              <div
                key={d}
                className="p-3 text-center font-semibold text-xs text-muted-foreground uppercase tracking-wider"
              >
                <span className="hidden sm:inline">{d}</span>
                <span className="sm:hidden">{d.substring(0, 3)}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 auto-rows-fr flex-1 bg-muted/10">
            {days.map((day, i) => {
              const isCurrentMonth = isSameMonth(day, currentMonth)
              const today = isToday(day)

              return (
                <div
                  key={i}
                  className={cn(
                    'border-b border-r p-1 sm:p-2 flex flex-col min-h-[100px] sm:min-h-[140px] transition-colors hover:bg-muted/30',
                    !isCurrentMonth && 'bg-slate-100/50 dark:bg-muted/30 text-muted-foreground',
                    today && 'bg-primary/5 border-primary/20',
                  )}
                >
                  <div className="text-right w-full mb-1 sm:mb-2">
                    <span
                      className={cn(
                        'text-sm font-semibold inline-flex items-center justify-center h-7 w-7 rounded-full',
                        today
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-slate-700 dark:text-slate-300',
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-1 sm:space-y-1.5 pr-1 scrollbar-thin">
                    {facilities.map((f) => {
                      if (f.isUnderMaintenance) return null

                      const occupying = studies.filter(
                        (s) => s.facilityId === f.id && isStudyActiveOnDate(s, day),
                      )
                      const occupiedSlots = occupying.reduce(
                        (acc, s) => acc + (s.allocatedSlots || 0),
                        0,
                      )
                      const available = f.capacity - occupiedSlots

                      const isFull = available <= 0
                      const isLow = available > 0 && available < f.capacity * 0.3

                      return (
                        <div
                          key={f.id}
                          className={cn(
                            'text-[10px] sm:text-xs px-1.5 py-1 rounded-md border truncate shadow-sm transition-all',
                            isFull
                              ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50'
                              : isLow
                                ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50',
                          )}
                          title={`${f.name}: ${Math.max(0, available)} vagas livres`}
                        >
                          <span className="font-semibold truncate block w-full">{f.name}</span>
                          <span className="opacity-90">{Math.max(0, available)} vagas</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
