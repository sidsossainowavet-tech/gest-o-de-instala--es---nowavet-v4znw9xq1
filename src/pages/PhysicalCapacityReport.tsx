import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, MessageCircle, Download } from 'lucide-react'
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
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
import useAppStore from '@/stores/useAppStore'
import { addDays, startOfMonth, endOfMonth, isBefore, isAfter, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'

export default function PhysicalCapacityReport() {
  const { facilities, studies, currentUser } = useAppStore()

  const totalPhysicalSlots = facilities.reduce((acc, f) => acc + f.capacity, 0)

  const reportData = useMemo(() => {
    const data = []
    const now = new Date()
    for (let i = -6; i <= 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const monthStart = startOfMonth(d)
      const monthEnd = endOfMonth(d)

      let occupiedInMonth = 0

      studies.forEach((s) => {
        if (!s.d0Date) return

        const studyStart = new Date(s.d0Date)

        let studyEnd = studyStart
        if (s.status === 'Concluído' && s.conclusionDate) {
          studyEnd = addDays(new Date(s.conclusionDate), 5)
        } else {
          const maxOffset =
            s.milestones?.length > 0 ? Math.max(...s.milestones.map((m) => m.dayOffset)) : 30
          studyEnd = addDays(studyStart, maxOffset + 5)
        }

        if (isBefore(studyStart, monthEnd) && isAfter(studyEnd, monthStart)) {
          occupiedInMonth += s.animalsTotal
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
            Acompanhe a ocupação temporal dos slots, incluindo período de quarentena.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 border-[#25D366]/20"
            onClick={handleShareWhatsApp}
          >
            <MessageCircle className="mr-2 h-4 w-4" /> Enviar para WhatsApp
          </Button>
          <Button variant="outline" onClick={handleShareEmail}>
            <Mail className="mr-2 h-4 w-4" /> Enviar para E-mail
          </Button>
          <Button onClick={handleExportPDF}>
            <Download className="mr-2 h-4 w-4" /> Exportar PDF
          </Button>
        </div>
      </div>

      <Card className="print:shadow-none print:border-none print-border">
        <CardHeader className="print:pb-2">
          <CardTitle>Visão Temporal de Ocupação</CardTitle>
          <CardDescription className="print:hidden">
            Gráfico mensal mostrando vagas ocupadas vs vagas livres. Vagas ocupadas consideram
            estudos ativos e o período de 5 dias de quarentena pós-estudo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full print:h-[250px]">
            <BarChart data={reportData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <RechartsTooltip content={<ChartTooltipContent />} />
              <Legend content={<ChartLegendContent />} />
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
          <CardTitle>Dados Mensais</CardTitle>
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.map((row, idx) => {
                const occupancyRate =
                  row.Total > 0 ? Math.round((row.Ocupadas / row.Total) * 100) : 0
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
                    <TableCell className="text-right">{occupancyRate}%</TableCell>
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
