import { useMemo } from 'react'
import { FileText, Download } from 'lucide-react'
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'

import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltipContent, ChartLegendContent } from '@/components/ui/chart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'

export default function Reports() {
  const { facilities, studies } = useAppStore()

  const chartData = useMemo(() => {
    return facilities.map((f) => {
      const occupied = studies
        .filter((s) => s.status === 'Ativo' && s.facilityId === f.id)
        .reduce((acc, s) => acc + s.animalsTotal, 0)
      return {
        name: f.name,
        used: occupied,
        free: f.capacity - occupied,
      }
    })
  }, [facilities, studies])

  const chartConfig = {
    used: { label: 'Ocupado', color: 'hsl(var(--primary))' },
    free: { label: 'Disponível', color: 'hsl(var(--muted-foreground))' },
  }

  const activeStudies = studies.filter((s) => s.status === 'Ativo')

  const handleExport = () => {
    toast.success('Relatório gerado com sucesso. O download iniciará em instantes.')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Relatórios Gerenciais
          </h1>
          <p className="text-muted-foreground mt-1">Métricas de utilização e responsabilidade.</p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" /> Exportar PDF
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-full md:col-span-2">
          <CardHeader>
            <CardTitle>Taxa de Utilização das Instalações</CardTitle>
            <CardDescription>
              Comparativo de vagas ocupadas vs livres por unidade no momento atual.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <BarChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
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
                      <TableCell className="text-right font-medium">{s.animalsTotal}</TableCell>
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
