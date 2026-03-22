import { useState, useMemo } from 'react'
import { Edit2 } from 'lucide-react'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'
import { MonthlyCapacity } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function CapacityPlanning() {
  const { monthlyCapacities, setMonthlyCapacity, currentUserRole, studies } = useAppStore()
  const [editingItem, setEditingItem] = useState<{
    month: number
    year: number
    maxSlots: number
  } | null>(null)

  if (currentUserRole !== 'Manager') {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Acesso negado. Apenas Administradores podem visualizar e gerenciar o planejamento de
        capacidade.
      </div>
    )
  }

  const next12Months = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => {
      const d = new Date()
      d.setMonth(d.getMonth() + i)
      const month = d.getMonth() + 1
      const year = d.getFullYear()

      const config = monthlyCapacities.find((c) => c.month === month && c.year === year)

      const usedSlots = studies.filter((s) => {
        if (!s.d0Date) return false
        const sDate = new Date(s.d0Date)
        return sDate.getMonth() + 1 === month && sDate.getFullYear() === year
      }).length

      return {
        month,
        year,
        date: d,
        maxSlots: config ? config.maxSlots : 0,
        isConfigured: !!config,
        usedSlots,
      }
    })
  }, [monthlyCapacities, studies])

  const handleEdit = (month: number, year: number, maxSlots: number) => {
    setEditingItem({ month, year, maxSlots })
  }

  const handleSave = () => {
    if (editingItem) {
      setMonthlyCapacity({
        id: '', // Will be handled in store
        month: editingItem.month,
        year: editingItem.year,
        maxSlots: editingItem.maxSlots,
      })
      toast.success('Capacidade atualizada com sucesso.')
      setEditingItem(null)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Planejamento de Capacidade
        </h1>
        <p className="text-muted-foreground mt-1">
          Defina o limite mensal de vagas para atividades clínicas.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Próximos 12 Meses</CardTitle>
          <CardDescription>
            Acompanhe e edite a capacidade disponível para alocação de novos estudos por mês.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted/20">
              <TableRow>
                <TableHead>Mês / Ano</TableHead>
                <TableHead>Status da Configuração</TableHead>
                <TableHead>Vagas Máximas</TableHead>
                <TableHead>Atividades Agendadas</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {next12Months.map((item) => (
                <TableRow key={`${item.month}-${item.year}`}>
                  <TableCell className="font-medium capitalize">
                    {format(item.date, 'MMMM yyyy', { locale: ptBR })}
                  </TableCell>
                  <TableCell>
                    {item.isConfigured ? (
                      <Badge
                        variant="outline"
                        className="bg-emerald-50 text-emerald-700 border-emerald-200"
                      >
                        Configurado
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-amber-50 text-amber-700 border-amber-200"
                      >
                        Não Definido
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold text-lg">{item.maxSlots}</TableCell>
                  <TableCell>
                    <span
                      className={`font-medium ${item.isConfigured && item.usedSlots >= item.maxSlots ? 'text-destructive' : ''}`}
                    >
                      {item.usedSlots}
                    </span>
                    {item.isConfigured && (
                      <span className="text-xs text-muted-foreground ml-2">
                        ({Math.max(0, item.maxSlots - item.usedSlots)} livres)
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(item.month, item.year, item.maxSlots)}
                    >
                      <Edit2 className="h-4 w-4 mr-2" /> Editar Limite
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!editingItem} onOpenChange={(o) => !o && setEditingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Capacidade Mensal</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <div className="space-y-4 py-4">
              <div className="bg-muted p-3 rounded-md text-sm font-medium capitalize">
                {format(new Date(editingItem.year, editingItem.month - 1), 'MMMM yyyy', {
                  locale: ptBR,
                })}
              </div>
              <div className="space-y-2">
                <Label>Vagas Totais Permitidas</Label>
                <Input
                  type="number"
                  min={0}
                  value={editingItem.maxSlots}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, maxSlots: parseInt(e.target.value) || 0 })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Número máximo de estudos clínicos que podem iniciar suas atividades neste mês.
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingItem(null)}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>Salvar Limite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
