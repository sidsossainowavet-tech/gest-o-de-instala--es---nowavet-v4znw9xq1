import { useMemo, useState } from 'react'
import { FileText, Download, CalendarDays, TrendingUp } from 'lucide-react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'

import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from '@/components/ui/chart'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import { isStudyActiveOrQuarantined } from '@/lib/facility-utils'
import { addDays, isAfter, isBefore } from 'date-fns'

export default function Reports() {
  const { facilities, studies, monthlyCapacities, hasPermission } = useAppStore()
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState<string>(currentYear.toString())
  const [seasonalityYear, setSeasonalityYear] = useState<string>(currentYear.toString())
  const [selectedFacility, setSelectedFacility] = useState<string>('all')

  const filteredStudies = useMemo(() => {
    if (selectedFacility === 'all') return studies
    return studies.filter((s) => s.facilityId === selectedFacility)
  }, [studies, selectedFacility])

  const facilityChartData = useMemo(() => {
    const targetFacilities =
      selectedFacility === 'all' ? facilities : facilities.filter((f) => f.id === selectedFacility)

    return targetFacilities.map((f) => {
      const occupied = filteredStudies
        .filter((s) => s.facilityId === f.id && isStudyActiveOrQuarantined(s))
        .reduce((acc, s) => acc + (s.allocatedSlots || s.animalsTotal || 0), 0)

      const capacity = f.isUnderMaintenance ? 0 : f.capacity
      return {
        name: f.name,
        used: occupied,
        free: Math.max(0, capacity - occupied),
      }
    })
  }, [facilities, filteredStudies, selectedFacility])

  const capacityChartData = useMemo(() => {
    const year = parseInt(selectedYear)
    const months = [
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

    const targetFacility =
      selectedFacility !== 'all' ? facilities.find((f) => f.id === selectedFacility) : null

    return months.map((monthName, idx) => {
      const mNum = idx + 1
      const config = monthlyCapacities.find((c) => c.month === mNum && c.year === year)

      const maxSlots =
        selectedFacility === 'all'
          ? config
            ? config.maxSlots
            : 0
          : targetFacility
            ? targetFacility.isUnderMaintenance
              ? 0
              : targetFacility.capacity
            : 0

      const usedSlots = filteredStudies.filter((s) => {
        if (!s.startDate) return false
        const d = new Date(s.startDate)
        return d.getMonth() + 1 === mNum && d.getFullYear() === year
      }).length

      return {
        name: monthName,
        'Atividades Agendadas': usedSlots,
        'Capacidade Máxima': maxSlots,
      }
    })
  }, [monthlyCapacities, filteredStudies, selectedYear, selectedFacility, facilities])

  const seasonalityChartData = useMemo(() => {
    const year = parseInt(seasonalityYear)
    const months = [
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

    return months.map((monthName, idx) => {
      let usedSlots = 0

      filteredStudies.forEach((s) => {
        if (s.status === 'Rejeitado' || s.status === 'Pendente') return
        if (!s.startDate) return

        const studyStart = new Date(s.startDate)
        studyStart.setHours(0, 0, 0, 0)

        let studyEnd = s.endDate ? new Date(s.endDate) : addDays(studyStart, 30)

        if (s.status === 'Concluído' && s.conclusionDate) {
          studyEnd = new Date(s.conclusionDate)
        }

        const quarantinedEnd = addDays(studyEnd, 5)

        const monthStart = new Date(year, idx, 1)
        const monthEnd = new Date(year, idx + 1, 0, 23, 59, 59)

        if (isBefore(studyStart, monthEnd) && isAfter(quarantinedEnd, monthStart)) {
          usedSlots += s.allocatedSlots || s.animalsTotal || 0
        }
      })

      return {
        name: monthName,
        vagasUtilizadas: usedSlots,
      }
    })
  }, [filteredStudies, seasonalityYear])

  const chartConfig = {
    used: { label: 'Ocupado', color: 'hsl(var(--primary))' },
    free: { label: 'Disponível', color: 'hsl(var(--muted-foreground))' },
  }

  const capacityChartConfig = {
    'Atividades Agendadas': { label: 'Agendados', color: 'hsl(var(--primary))' },
    'Capacidade Máxima': { label: 'Capacidade', color: 'hsl(var(--secondary))' },
  }

  const seasonalityChartConfig = {
    vagasUtilizadas: { label: 'Vagas Utilizadas', color: 'hsl(var(--primary))' },
  }

  const activeStudies = filteredStudies.filter((s) => s.status === 'Ativo')

  const handleExport = () => {
    toast.success('Relatório gerado com sucesso. O download iniciará em instantes.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Relatórios Gerenciais
          </h1>
          <p className="text-muted-foreground mt-1">Métricas de utilização e responsabilidade.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-[240px]">
            <Select value={selectedFacility} onValueChange={setSelectedFacility}>
              <SelectTrigger>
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
          {hasPermission('exportPdf') && (
            <Button onClick={handleExport} variant="outline" className="w-full sm:w-auto">
              <Download className="mr-2 h-4 w-4" /> Exportar PDF
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {hasPermission('accessSeasonality') && (
          <Card className="col-span-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-primary" /> Dashboard de Sazonalidade
                </CardTitle>
                <CardDescription>Histórico de vagas utilizadas ao longo dos meses.</CardDescription>
              </div>
              <div className="w-32">
                <Select value={seasonalityYear} onValueChange={setSeasonalityYear}>
                  <SelectTrigger>
                    <SelectValue placeholder="Ano" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={(currentYear - 1).toString()}>{currentYear - 1}</SelectItem>
                    <SelectItem value={currentYear.toString()}>{currentYear}</SelectItem>
                    <SelectItem value={(currentYear + 1).toString()}>{currentYear + 1}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer config={seasonalityChartConfig} className="h-[300px] w-full">
                <LineChart
                  data={seasonalityChartData}
                  margin={{ top: 20, right: 20, left: -20, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <RechartsTooltip content={<ChartTooltipContent />} />
                  <Legend content={<ChartLegendContent />} />
                  <Line
                    type="monotone"
                    dataKey="vagasUtilizadas"
                    stroke="var(--color-vagasUtilizadas)"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )}

        <Card className="col-span-full">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="flex items-center">
                <CalendarDays className="mr-2 h-5 w-5 text-primary" /> Planejamento de Capacidade
              </CardTitle>
              <CardDescription>
                Relação entre capacidade máxima de estudos vs estudos agendados.
              </CardDescription>
            </div>
            <div className="w-32">
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="Ano" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={(currentYear - 1).toString()}>{currentYear - 1}</SelectItem>
                  <SelectItem value={currentYear.toString()}>{currentYear}</SelectItem>
                  <SelectItem value={(currentYear + 1).toString()}>{currentYear + 1}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ChartContainer config={capacityChartConfig} className="h-[300px] w-full">
              <BarChart
                data={capacityChartData}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <RechartsTooltip content={<ChartTooltipContent />} />
                <Legend content={<ChartLegendContent />} />
                <Bar
                  dataKey="Atividades Agendadas"
                  fill="var(--color-Atividades Agendadas)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
                <Bar
                  dataKey="Capacidade Máxima"
                  fill="var(--color-Capacidade Máxima)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                  opacity={0.5}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-full md:col-span-2">
          <CardHeader>
            <CardTitle>Taxa de Utilização das Instalações</CardTitle>
            <CardDescription>
              Comparativo de vagas ocupadas vs livres por unidade no momento atual.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <BarChart
                data={facilityChartData}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <RechartsTooltip content={<ChartTooltipContent />} />
                <Legend content={<ChartLegendContent />} />
                <Bar
                  dataKey="used"
                  fill="var(--color-used)"
                  radius={[4, 4, 0, 0]}
                  stackId="a"
                  maxBarSize={60}
                />
                <Bar
                  dataKey="free"
                  fill="var(--color-free)"
                  radius={[4, 4, 0, 0]}
                  stackId="a"
                  maxBarSize={60}
                  opacity={0.3}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-full md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5 text-primary" /> Relatório de Responsabilidade
              Técnica
            </CardTitle>
            <CardDescription>
              Relação de estudos ativos, instalações em uso e investigadores principais.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Estudo / CEUA</TableHead>
                  <TableHead>Investigador Principal</TableHead>
                  <TableHead>Instalação</TableHead>
                  <TableHead className="text-right">Animais Alocados</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeStudies.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                      Nenhum estudo ativo.
                    </TableCell>
                  </TableRow>
                ) : (
                  activeStudies.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="font-medium">{s.number}</div>
                        <div className="text-xs text-muted-foreground">{s.ceua}</div>
                      </TableCell>
                      <TableCell>{s.investigator}</TableCell>
                      <TableCell>{facilities.find((f) => f.id === s.facilityId)?.name}</TableCell>
                      <TableCell className="text-right font-medium">
                        {s.allocatedSlots || s.animalsTotal}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
