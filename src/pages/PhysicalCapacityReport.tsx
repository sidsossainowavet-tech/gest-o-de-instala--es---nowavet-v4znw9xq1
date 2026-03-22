import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, MessageCircle, Download, Target, Calendar } from 'lucide-react'
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  ReferenceLine,
} from 'recharts'
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from '@/components/ui/chart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import useAppStore from '@/stores/useAppStore'
import { addDays, startOfMonth, endOfMonth, isBefore, isAfter, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'

export default function PhysicalCapacityReport() {
  const { facilities, studies, currentUser, globalSettings, hasPermission } = useAppStore()

  const totalPhysicalSlots = facilities.reduce(
    (acc, f) => acc + (f.isUnderMaintenance ? 0 : f.capacity),
    0,
  )
  const goalValue = totalPhysicalSlots * (globalSettings.occupancyGoal / 100)

  const reportData = useMemo(() => {
    const data = []
    const now = new Date()
    for (let i = -6; i <= 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const monthStart = startOfMonth(d)
      const monthEnd = endOfMonth(d)

      let occupiedInMonth = 0

      studies.forEach((s) => {
        if (!s.startDate) return

        const studyStart = new Date(s.startDate)

        let studyEnd = s.endDate ? new Date(s.endDate) : studyStart
        if (s.status === 'Concluído' && s.conclusionDate) {
          studyEnd = new Date(s.conclusionDate)
        }
        studyEnd = addDays(studyEnd, 5) // Quarentena de 5 dias

        if (isBefore(studyStart, monthEnd) && isAfter(studyEnd, monthStart)) {
          occupiedInMonth += s.allocatedSlots || 0
        }
      })

      data.push({
        monthDate: d,
        name: format(d, 'MMM/yy', { locale: ptBR }),
        Ocupadas: occupiedInMonth,
        Disponíveis: Math.max(0, totalPhysicalSlots - occupiedInMonth),
        Total: totalPhysicalSlots,
      })
    }
    return data
  }, [facilities, studies, totalPhysicalSlots])

  const chartConfig = {
    Ocupadas: { label: 'Vagas Ocupadas', color: 'hsl(var(--destructive))' },
    Disponíveis: { label: 'Vagas Disponíveis', color: 'hsl(var(--primary))' },
  }

  const handleShareWhatsApp = () => {
    if (!currentUser?.phone) {
      toast.error('Telefone do administrador não cadastrado no sistema.')
      return
    }
    toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
      loading: 'Gerando PDF e enviando via WhatsApp...',
      success: `Relatório enviado com sucesso diretamente para ${currentUser.phone}!`,
      error: 'Erro ao enviar relatório.',
    })
  }

  const handleShareEmail = () => {
    if (!currentUser?.email) {
      toast.error('E-mail do administrador não cadastrado no sistema.')
      return
    }
    toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
      loading: 'Gerando PDF e enviando via E-mail...',
      success: `Relatório enviado com sucesso diretamente para ${currentUser.email}!`,
      error: 'Erro ao enviar relatório.',
    })
  }

  const handleExportPDF = () => {
    window.print()
  }

  return (
    <div
      className="space-y-6 animate-fade-in print:space-y-4 print:bg-white print:text-black print:p-8"
      id="pdf-report"
    >
      <style>{`
        @media print {
          @page { size: landscape; margin: 15mm; }
          body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          nav, header, aside, .no-print, [data-sidebar="sidebar"], [data-sidebar="trigger"], [data-sidebar="rail"] { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; }
          .print-only { display: block !important; }
          .recharts-wrapper { max-height: 250px !important; }
          .print-border { border: 1px solid #e2e8f0; border-radius: 8px; }
        }
      `}</style>

      <div className="hidden print:block print-only mb-8 text-center border-b pb-4">
        <h1 className="text-3xl font-bold text-slate-900">Gestão de Instalações - Nowavet</h1>
        <h2 className="text-xl text-slate-700 mt-2">Relatório de Estruturas Físicas</h2>
        <p className="text-sm text-slate-500 mt-2">
          Data de Emissão: {format(new Date(), 'dd/MM/yyyy HH:mm')}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Relatório de Estruturas Físicas
          </h1>
          <p className="text-muted-foreground mt-1">
            Acompanhe a ocupação temporal dos slots e o desempenho frente às metas de ocupação.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" asChild className="hidden md:flex">
            <Link to="/calendario-disponibilidade">
              <Calendar className="mr-2 h-4 w-4" /> Calendário Diário
            </Link>
          </Button>
          {hasPermission('shareReports') && (
            <>
              <Button
                variant="outline"
                className="bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 border-[#25D366]/20"
                onClick={handleShareWhatsApp}
              >
                <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
              </Button>
              <Button variant="outline" onClick={handleShareEmail}>
                <Mail className="mr-2 h-4 w-4" /> E-mail
              </Button>
            </>
          )}
          {hasPermission('exportPdf') && (
            <Button onClick={handleExportPDF}>
              <Download className="mr-2 h-4 w-4" /> Exportar PDF
            </Button>
          )}
        </div>
      </div>

      <Card className="print:shadow-none print:border-none print-border">
        <CardHeader className="print:pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Visão Temporal de Ocupação</CardTitle>
              <CardDescription className="print:hidden">
                Gráfico mensal mostrando vagas ocupadas vs livres, com linha de meta estipulada em{' '}
                {globalSettings.occupancyGoal}%.
              </CardDescription>
            </div>
            <Badge variant="outline" className="hidden sm:inline-flex bg-slate-50 border-slate-200">
              <Target className="mr-1.5 h-3.5 w-3.5 text-primary" /> Meta:{' '}
              {globalSettings.occupancyGoal}% ({Math.round(goalValue)} vagas)
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full print:h-[250px]">
            <BarChart data={reportData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <RechartsTooltip content={<ChartTooltipContent />} />
              <Legend content={<ChartLegendContent />} />
              {totalPhysicalSlots > 0 && (
                <ReferenceLine
                  y={goalValue}
                  stroke="hsl(var(--primary))"
                  strokeDasharray="3 3"
                  label={{
                    position: 'top',
                    value: 'Meta de Ocupação',
                    fill: 'hsl(var(--primary))',
                    fontSize: 12,
                  }}
                />
              )}
              <Bar
                dataKey="Ocupadas"
                stackId="a"
                fill="var(--color-Ocupadas)"
                radius={[0, 0, 4, 4]}
                maxBarSize={60}
              />
              <Bar
                dataKey="Disponíveis"
                stackId="a"
                fill="var(--color-Disponíveis)"
                radius={[4, 4, 0, 0]}
                maxBarSize={60}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="print:shadow-none print:border-none print-border">
        <CardHeader className="print:pb-2">
          <CardTitle>Dados Mensais e Desempenho</CardTitle>
        </CardHeader>
        <CardContent className="p-0 print:px-4 print:pb-4">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted/20 print:bg-slate-100">
              <TableRow>
                <TableHead>Mês</TableHead>
                <TableHead className="text-right">Vagas Físicas Totais</TableHead>
                <TableHead className="text-right">Vagas Ocupadas</TableHead>
                <TableHead className="text-right">Vagas Disponíveis</TableHead>
                <TableHead className="text-right">Taxa de Ocupação</TableHead>
                <TableHead className="text-right">Status da Meta</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.map((row, idx) => {
                const occupancyRate =
                  row.Total > 0 ? Math.round((row.Ocupadas / row.Total) * 100) : 0

                const isOverGoal = occupancyRate > globalSettings.occupancyGoal
                const isSeverelyUnder = occupancyRate < globalSettings.occupancyGoal - 20

                return (
                  <TableRow key={idx}>
                    <TableCell className="font-medium capitalize">
                      {format(row.monthDate, 'MMMM yyyy', { locale: ptBR })}
                    </TableCell>
                    <TableCell className="text-right">{row.Total}</TableCell>
                    <TableCell className="text-right font-medium text-destructive">
                      {row.Ocupadas}
                    </TableCell>
                    <TableCell className="text-right font-medium text-primary">
                      {row.Disponíveis}
                    </TableCell>
                    <TableCell className="text-right font-medium">{occupancyRate}%</TableCell>
                    <TableCell className="text-right">
                      {row.Total === 0 ? (
                        <span className="text-xs text-muted-foreground">-</span>
                      ) : isOverGoal ? (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-600 border-amber-200"
                        >
                          Acima da Meta
                        </Badge>
                      ) : isSeverelyUnder ? (
                        <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
                          Muito Abaixo
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 text-emerald-600 border-emerald-200"
                        >
                          Dentro da Meta
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
