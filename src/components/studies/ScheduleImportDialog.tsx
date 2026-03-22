import { useState } from 'react'
import { Upload } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import { Milestone } from '@/lib/types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (milestones: Milestone[]) => void
}

export function ScheduleImportDialog({ open, onOpenChange, onImport }: Props) {
  const [csvData, setCsvData] = useState('')
  const [preview, setPreview] = useState<{ dayOffset: number; label: string }[]>([])

  const handleProcess = () => {
    try {
      const lines = csvData.split('\n')
      const parsed = lines
        .map((line) => {
          const parts = line.split(',')
          if (parts.length < 2) return null
          const day = parseInt(parts[0].trim(), 10)
          const label = parts.slice(1).join(',').trim()
          if (isNaN(day) || !label) return null
          return { dayOffset: day, label }
        })
        .filter(Boolean) as { dayOffset: number; label: string }[]

      if (parsed.length === 0) {
        toast.error('Nenhum dado válido encontrado. Verifique o formato do texto.')
        return
      }

      setPreview(parsed)
      toast.success('Pré-visualização gerada.')
    } catch (e) {
      toast.error('Erro ao processar os dados.')
    }
  }

  const handleConfirm = () => {
    const milestones: Milestone[] = preview.map((p) => ({
      id: Math.random().toString(36).substring(7),
      label: p.label,
      dayOffset: p.dayOffset,
    }))
    onImport(milestones)
    setCsvData('')
    setPreview([])
    onOpenChange(false)
    toast.success('Atividades importadas com sucesso!')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) {
          setCsvData('')
          setPreview([])
        }
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" /> Importar Cronograma
          </DialogTitle>
          <DialogDescription>
            Cole os dados no formato CSV (Dia, Atividade) para gerar as atividades do estudo
            automaticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!preview.length ? (
            <div className="space-y-2">
              <Textarea
                placeholder="-7,Aclimatação&#10;0,Primeira Dose&#10;14,Avaliação Final"
                value={csvData}
                onChange={(e) => setCsvData(e.target.value)}
                className="h-40 font-mono text-sm resize-none"
              />
              <Button onClick={handleProcess} className="w-full">
                Processar Dados
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border rounded-md max-h-60 overflow-auto">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="w-20">Dia</TableHead>
                      <TableHead>Atividade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {preview.map((p, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium text-primary">
                          D{p.dayOffset >= 0 ? `+${p.dayOffset}` : p.dayOffset}
                        </TableCell>
                        <TableCell>{p.label}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button onClick={() => setPreview([])} variant="outline" className="w-full">
                Voltar e Editar Dados
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm} disabled={preview.length === 0}>
            Confirmar Importação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
