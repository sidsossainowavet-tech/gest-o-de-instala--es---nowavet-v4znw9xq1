import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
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
import { Badge } from '@/components/ui/badge'
import { Clock, ListOrdered, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'
import { Facility } from '@/lib/types'
import { format } from 'date-fns'

interface Props {
  facility: Facility | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FacilityWaitlistDialog({ facility, open, onOpenChange }: Props) {
  const { studies, addToWaitlist, removeFromWaitlist } = useAppStore()
  const [selectedStudy, setSelectedStudy] = useState('')

  if (!facility) return null

  const plannedStudies = studies.filter((s) => s.status === 'Planejado')
  const waitlist = facility.waitlist || []

  const handleAdd = () => {
    if (!selectedStudy) {
      toast.error('Selecione um estudo planejado.')
      return
    }
    addToWaitlist(facility.id, selectedStudy)
    setSelectedStudy('')
    toast.success('Estudo reservado com prioridade.')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-primary" />
            Fila de Espera: {facility.name}
          </DialogTitle>
          <DialogDescription>
            Gerencie a fila de prioridade para os slots que estão atualmente em período de
            quarentena.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="bg-muted/30 p-4 rounded-lg border flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 space-y-2 w-full">
              <label className="text-sm font-medium">Reservar com Prioridade</label>
              <Select value={selectedStudy} onValueChange={setSelectedStudy}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um estudo Planejado..." />
                </SelectTrigger>
                <SelectContent>
                  {plannedStudies.length === 0 && (
                    <SelectItem value="none" disabled>
                      Nenhum estudo planejado disponível
                    </SelectItem>
                  )}
                  {plannedStudies.map((s) => (
                    <SelectItem
                      key={s.id}
                      value={s.id}
                      disabled={waitlist.some((w) => w.studyId === s.id)}
                    >
                      {s.number} - {s.investigator} ({s.animalsTotal} animais)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} disabled={!selectedStudy || selectedStudy === 'none'}>
              <Plus className="h-4 w-4 mr-2" /> Adicionar à Fila
            </Button>
          </div>

          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Ordem</TableHead>
                  <TableHead>Estudo</TableHead>
                  <TableHead>Animais</TableHead>
                  <TableHead>Adicionado em</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {waitlist.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground h-24">
                      A fila de espera está vazia para esta instalação.
                    </TableCell>
                  </TableRow>
                ) : (
                  waitlist.map((item, index) => {
                    const study = studies.find((s) => s.id === item.studyId)
                    return (
                      <TableRow key={item.studyId}>
                        <TableCell>
                          <Badge variant={index === 0 ? 'default' : 'secondary'}>
                            #{index + 1}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {study?.number || 'Estudo Excluído'}
                        </TableCell>
                        <TableCell>{study?.animalsTotal || '-'}</TableCell>
                        <TableCell className="text-muted-foreground text-sm flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(item.addedAt), 'dd/MM/yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => removeFromWaitlist(facility.id, item.studyId)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
