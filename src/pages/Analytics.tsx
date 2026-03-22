import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegendContent,
  ChartConfig,
} from '@/components/ui/chart'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { GanttChart } from '@/components/GanttChart'
import { format, addDays, isBefore, isAfter, startOfMonth, endOfMonth } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Navigate } from 'react-router-dom'

export default function Analytics() {
  const { facilities, studies, hasPermission } = useAppStore()
  const [period, setPeriod] = useState('6m')
  const [selectedFacility, setSelectedFacility] = useState('all')

  const currentYear = new Date().getFullYear()
  const [selectedYears, setSelectedYears] = useState<string[]>([
    currentYear.toString(),
    (currentYear - 1).toString(),
  ])

  const chartData = useMemo(() => {
    const monthsCount = period === '3m' ? 3 : period === '12m' ? 12 : 6
    const data = []
    const now = new Date()

    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStart = startOfMonth(d)
      const monthEnd = endOfMonth(d)
      const monthName = format(d, 'MMM/yy', { locale: ptBR })

      let capacity = 0
      let occupancy = 0

      facilities.forEach((f) => {
        if (selectedFacility === 'all' || selectedFacility === f.id) {
          capacity += f.isUnderMaintenance ? 0 : f.capacity

          const currentOccupied = studies
            .filter((s) => {
              if (s.facilityId !== f.id) return false
              if (s.status === 'Rejeitado' || s.status === 'Pendente') return false
              if (!s.startDate) return false

              const start = new Date(s.startDate)
              start.setHours(0, 0, 0, 0)

              let end = s.endDate ? new Date(s.endDate) : addDays(start, 30)
              if (s.status === 'Concluído' && s.conclusionDate) {
                end = new Date(s.conclusionDate)
              }
              end.setHours(23, 59, 59, 999)

              const quarantinedEnd = addDays(end, 5)

              return isBefore(start, monthEnd) && isAfter(quarantinedEnd, monthStart)
            })
            .reduce((acc, s) => acc + (s.allocatedSlots || s.animalsTotal || 0), 0)

          occupancy += currentOccupied
        }
      })

      data.push({
        name: monthName,
        Ocupação: occupancy,
        Capacidade: capacity,
      })
    }
    return data
  }, [facilities, studies, period, selectedFacility])

  const seasonalityData = useMemo(() => {
    const monthsList = [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ]

    return monthsList.map((m, idx) => {
      const row: any = { name: m }

      selectedYears.forEach((yearStr) => {
        const year = parseInt(yearStr)
        let occupied = 0

        studies.forEach((s) => {
          if (selectedFacility !== 'all' && s.facilityId !== selectedFacility) return
          if (s.status === 'Rejeitado' || s.status === 'Pendente') return
          if (!s.startDate) return

          const start = new Date(s.startDate)
          start.setHours(0, 0, 0, 0)

          let end = s.endDate ? new Date(s.endDate) : addDays(start, 30)
          if (s.status === 'Concluído' && s.conclusionDate) {
            end = new Date(s.conclusionDate)
          }
          const quarantinedEnd = addDays(end, 5)

          const monthStart = new Date(year, idx, 1)
          const monthEnd = new Date(year, idx + 1, 0, 23, 59, 59)

          if (isBefore(start, monthEnd) && isAfter(quarantinedEnd, monthStart)) {
            occupied += s.allocatedSlots || s.animalsTotal || 0
          }
        })

        row[yearStr] = occupied
      })

      return row
    })
  }, [selectedYears, studies, selectedFacility])

  const chartConfig = {
    Ocupação: { label: 'Ocupação', color: 'hsl(var(--primary))' },
    Capacidade: { label: 'Capacidade', color: 'hsl(var(--muted-foreground))' },
  }

  const yearColors = [
    'hsl(var(--primary))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
  ]

  const seasonalityConfig = selectedYears.reduce((acc, year, i) => {
    acc[year] = { label: year, color: yearColors[i % yearColors.length] }
    return acc
  }, {} as ChartConfig)

  const handleExportPDF = () => {
    window.print()
  }

  if (!hasPermission('accessSeasonality')) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="space-y-6 animate-fade-in-up pb-8 print:p-8 print:space-y-4 print:bg-white print:text-black">
      <style>{`
        @media print {
          @page { size: landscape; margin: 15mm; }
          body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          nav, header, aside, .no-print, [data-sidebar="sidebar"], [data-sidebar="trigger"], [data-sidebar="rail"] { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; }
          .print-border { border: 1px solid #e2e8f0; border-radius: 8px; }
          .recharts-wrapper { max-height: 300px !important; }
        }
      `}</style>

      <div className="hidden print:block print-only mb-8 text-center border-b pb-4">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Analítico - Nowavet</h1>
        <p className="text-sm text-slate-500 mt-2">
          Data de Emissão: {format(new Date(), 'dd/MM/yyyy HH:mm')}
        </p>
      </div>

      <div className="flex justify-between items-end no-print">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Visão estratégica, métricas e cronograma de ocupação das instalações.
          </p>
        </div>
        {hasPermission('exportPdf') && (
          <Button onClick={handleExportPDF} variant="outline">
            <Download className="mr-2 h-4 w-4" /> Exportar PDF
          </Button>
        )}
      </div>

      <div className="no-print">
        <GanttChart facilities={facilities} studies={studies} />
      </div>

      <Card className="print:shadow-none print:border-none print-border">
        <CardHeader className="pb-3 border-b mb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle>Evolução de Ocupação vs Capacidade</CardTitle>
              <CardDescription className="print:hidden">
                Análise histórica e tendência de uso das instalações ao longo do tempo.
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 no-print">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3m">Últimos 3 meses</SelectItem>
                  <SelectItem value="6m">Últimos 6 meses</SelectItem>
                  <SelectItem value="12m">Últimos 12 meses</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedFacility} onValueChange={setSelectedFacility}>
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
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full print:h-[250px]">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="fillOcupacao" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-Ocupação)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-Ocupação)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillCapacidade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-Capacidade)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-Capacidade)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <RechartsTooltip content={<ChartTooltipContent />} />
              <Legend content={<ChartLegendContent />} />
              <Area
                type="monotone"
                dataKey="Capacidade"
                stroke="var(--color-Capacidade)"
                fillOpacity={1}
                fill="url(#fillCapacidade)"
              />
              <Area
                type="monotone"
                dataKey="Ocupação"
                stroke="var(--color-Ocupação)"
                fillOpacity={1}
                fill="url(#fillOcupacao)"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="print:shadow-none print:border-none print-border print:mt-8">
        <CardHeader className="pb-3 border-b mb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle>Dashboard de Sazonalidade (Comparativo Anual)</CardTitle>
              <CardDescription className="print:hidden">
                Compare as tendências de ocupação entre diferentes anos.
              </CardDescription>
            </div>
            <div className="no-print">
              <ToggleGroup
                type="multiple"
                value={selectedYears}
                onValueChange={(v) => v.length && setSelectedYears(v)}
              >
                {[currentYear - 2, currentYear - 1, currentYear, currentYear + 1].map((y) => (
                  <ToggleGroupItem key={y} value={y.toString()} className="text-xs">
                    {y}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={seasonalityConfig} className="h-[350px] w-full print:h-[250px]">
            <LineChart data={seasonalityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <RechartsTooltip content={<ChartTooltipContent />} />
              <Legend content={<ChartLegendContent />} />
              {selectedYears.map((year) => (
                <Line
                  key={year}
                  type="monotone"
                  dataKey={year}
                  stroke={`var(--color-${year})`}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
