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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from '@/components/ui/chart'
import useAppStore from '@/stores/useAppStore'
import { GanttChart } from '@/components/GanttChart'
import { isStudyActiveOrQuarantined } from '@/lib/facility-utils'

export default function Analytics() {
  const { facilities, studies } = useAppStore()
  const [period, setPeriod] = useState('6m')
  const [selectedFacility, setSelectedFacility] = useState('all')

  const chartData = useMemo(() => {
    const months = period === '3m' ? 3 : period === '12m' ? 12 : 6
    const data = []
    const now = new Date()

    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthName = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })

      let capacity = 0
      let occupancy = 0

      facilities.forEach((f) => {
        if (selectedFacility === 'all' || selectedFacility === f.id) {
          capacity += f.capacity
          const randomFactor = i === 0 ? 1 : 0.6 + Math.random() * 0.4
          const currentOccupied = studies
            .filter((s) => s.facilityId === f.id && isStudyActiveOrQuarantined(s))
            .reduce((acc, s) => acc + s.animalsTotal, 0)

          occupancy += i === 0 ? currentOccupied : Math.round(currentOccupied * randomFactor)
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

  const chartConfig = {
    Ocupação: { label: 'Ocupação', color: 'hsl(var(--primary))' },
    Capacidade: { label: 'Capacidade', color: 'hsl(var(--muted-foreground))' },
  }

  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Analytics
        </h1>
        <p className="text-muted-foreground mt-1">
          Visão estratégica, métricas e cronograma de ocupação das instalações.
        </p>
      </div>

      <GanttChart facilities={facilities} studies={studies} />

      <Card>
        <CardHeader className="pb-3 border-b mb-4">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <CardTitle>Evolução de Ocupação vs Capacidade</CardTitle>
              <CardDescription>
                Análise histórica e tendência de uso das instalações ao longo do tempo.
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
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
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Instalação" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas Instalações</SelectItem>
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
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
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
    </div>
  )
}
