import { useState, useEffect, useMemo } from 'react'
import { Mail, Plus, Trash2 } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'

import { Study, Milestone, Facility } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet'

interface StudySheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  study?: Study | null
  facilities: Facility[]
  allStudies: Study[]
  onSave: (study: Study) => void
}

const emptyStudy: Partial<Study> = {
  number: '',
  ceua: '',
  animalsTotal: 0,
  animalsMale: 0,
  animalsFemale: 0,
  status: 'Planejado',
  investigator: '',
  milestones: [],
}

export function StudySheet({
  open,
  onOpenChange,
  study,
  facilities,
  allStudies,
  onSave,
}: StudySheetProps) {
  const [formData, setFormData] = useState<Partial<Study>>(emptyStudy)
  const [d0Date, setD0Date] = useState<Date | null>(null)

  const [newMSLabel, setNewMSLabel] = useState('')
  const [newMSDay, setNewMSDay] = useState('')

  useEffect(() => {
    if (study && open) {
      setFormData(study)
      setD0Date(study.d0Date ? new Date(study.d0Date) : null)
    } else if (open) {
      setFormData(emptyStudy)
      setD0Date(null)
    }
  }, [study, open])

  const currentOccupied = useMemo(() => {
    if (!formData.facilityId) return 0
    return allStudies
      .filter(
        (s) => s.status === 'Ativo' && s.facilityId === formData.facilityId && s.id !== formData.id,
      )
      .reduce((acc, s) => acc + s.animalsTotal, 0)
  }, [formData.facilityId, formData.id, allStudies])

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === formData.facilityId),
    [formData.facilityId, facilities],
  )

  const handleSave = () => {
    const { number, ceua, animalsTotal, animalsMale, animalsFemale, facilityId, investigator } =
      formData

    if (!number || !ceua || !facilityId || !investigator) {
      toast.error('Preencha todos os campos obrigatórios gerais.')
      return
    }

    if (Number(animalsMale) + Number(animalsFemale) !== Number(animalsTotal)) {
      toast.error('A soma de machos e fêmeas deve ser igual ao total de animais.')
      return
    }

    if (formData.status === 'Ativo' && selectedFacility) {
      if (currentOccupied + Number(animalsTotal) > selectedFacility.capacity) {
        toast.error(
          `Conflito de Capacidade! ${selectedFacility.name} suporta apenas ${selectedFacility.capacity} animais (restam ${selectedFacility.capacity - currentOccupied}).`,
        )
        return
      }
    }

    onSave({
      ...(formData as Study),
      id: formData.id || Math.random().toString(36).substring(7),
      d0Date: d0Date ? d0Date.toISOString() : null,
      animalsTotal: Number(animalsTotal),
      animalsMale: Number(animalsMale),
      animalsFemale: Number(animalsFemale),
      milestones: formData.milestones || [],
    })

    toast.success('Estudo salvo com sucesso.')
    onOpenChange(false)
  }

  const addMilestone = () => {
    if (!newMSLabel || newMSDay === '') return
    const dayOff = parseInt(newMSDay)
    const newMS: Milestone = {
      id: Math.random().toString(36).substring(7),
      label: newMSLabel,
      dayOffset: dayOff,
    }
    setFormData((prev) => ({
      ...prev,
      milestones: [...(prev.milestones || []), newMS].sort((a, b) => a.dayOffset - b.dayOffset),
    }))
    setNewMSLabel('')
    setNewMSDay('')
  }

  const removeMilestone = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).filter((m) => m.id !== id),
    }))
  }

  const sendEmail = () => {
    toast.success('Cronograma enviado por e-mail para a equipe do estudo!')
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl md:max-w-2xl overflow-y-auto w-full">
        <SheetHeader className="pb-4">
          <SheetTitle>{study ? 'Editar Estudo' : 'Novo Estudo Clínico'}</SheetTitle>
          <SheetDescription>
            Configure as informações gerais e o cronograma do estudo.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="geral" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="geral">Dados Gerais</TabsTrigger>
            <TabsTrigger value="cronograma">Cronograma Relativo</TabsTrigger>
          </TabsList>

          <TabsContent value="geral" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Número do Estudo</Label>
                <Input
                  value={formData.number}
                  onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                  placeholder="EST-000"
                />
              </div>
              <div className="space-y-2">
                <Label>Aprovação CEUA</Label>
                <Input
                  value={formData.ceua}
                  onChange={(e) => setFormData({ ...formData, ceua: e.target.value })}
                  placeholder="CEUA-123"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Investigador Principal</Label>
              <Input
                value={formData.investigator}
                onChange={(e) => setFormData({ ...formData, investigator: e.target.value })}
                placeholder="Nome do responsável"
              />
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 border rounded-md bg-muted/30">
              <div className="space-y-2">
                <Label>Total de Animais</Label>
                <Input
                  type="number"
                  value={formData.animalsTotal || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, animalsTotal: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Machos</Label>
                <Input
                  type="number"
                  value={formData.animalsMale || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, animalsMale: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Fêmeas</Label>
                <Input
                  type="number"
                  value={formData.animalsFemale || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, animalsFemale: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Instalação (Vagas disponiveis)</Label>
                <Select
                  value={formData.facilityId}
                  onValueChange={(v) => setFormData({ ...formData, facilityId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map((f) => {
                      const occ = allStudies
                        .filter(
                          (s) =>
                            s.status === 'Ativo' && s.facilityId === f.id && s.id !== formData.id,
                        )
                        .reduce((acc, s) => acc + s.animalsTotal, 0)
                      return (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name} ({f.capacity - occ} livres)
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as Study['status'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Planejado">Planejado</SelectItem>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Concluído">Concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cronograma" className="space-y-6 pt-4">
            <div className="flex flex-col sm:flex-row gap-4 items-end bg-accent/30 p-4 rounded-lg border border-accent">
              <div className="space-y-2 flex-1">
                <Label>Definir Data Base (Dia 0)</Label>
                <DatePicker date={d0Date} setDate={setD0Date} className="w-full" />
              </div>
              <Button
                variant="secondary"
                onClick={sendEmail}
                disabled={!study}
                className="w-full sm:w-auto"
              >
                <Mail className="mr-2 h-4 w-4" /> Enviar por E-mail
              </Button>
            </div>

            <div className="space-y-4">
              <div className="flex items-end gap-2">
                <div className="space-y-2 w-24 shrink-0">
                  <Label>Dia (ex: -7, 0)</Label>
                  <Input
                    type="number"
                    value={newMSDay}
                    onChange={(e) => setNewMSDay(e.target.value)}
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <Label>Descrição do Evento</Label>
                  <Input
                    placeholder="Ex: Início do Tratamento"
                    value={newMSLabel}
                    onChange={(e) => setNewMSLabel(e.target.value)}
                  />
                </div>
                <Button onClick={addMilestone} variant="outline" className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Dia</TableHead>
                      <TableHead>Evento</TableHead>
                      <TableHead className="w-32">Data Calendário</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!formData.milestones || formData.milestones.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
                          Nenhum evento adicionado.
                        </TableCell>
                      </TableRow>
                    ) : (
                      formData.milestones.map((m) => (
                        <TableRow key={m.id}>
                          <TableCell className="font-medium text-primary">
                            D{m.dayOffset >= 0 ? `+${m.dayOffset}` : m.dayOffset}
                          </TableCell>
                          <TableCell>{m.label}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {d0Date ? format(addDays(d0Date, m.dayOffset), 'dd/MM/yyyy') : '-'}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeMilestone(m.id)}
                              className="h-8 w-8 text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <SheetFooter className="pt-8">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Estudo</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
