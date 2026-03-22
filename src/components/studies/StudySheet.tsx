import { useState, useEffect, useMemo } from 'react'
import { Mail, Plus, Trash2, Calendar as CalendarIcon, Download } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { toast } from 'sonner'

import useAppStore from '@/stores/useAppStore'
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
  attachments: [],
}

export function StudySheet({
  open,
  onOpenChange,
  study,
  facilities,
  allStudies,
  onSave,
}: StudySheetProps) {
  const { currentUserRole } = useAppStore()
  const isIntern = currentUserRole === 'Intern'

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
          `Conflito de Capacidade! ${selectedFacility.name} suporta apenas ${selectedFacility.capacity} animais.`,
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
      attachments: formData.attachments || [],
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

  const handleExportICS = () => {
    if (!study || !d0Date) return
    let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\n'
    ;(formData.milestones || []).forEach((m) => {
      const mD = addDays(d0Date, m.dayOffset)
      const st = format(mD, "yyyyMMdd'T'100000")
      const en = format(mD, "yyyyMMdd'T'110000")
      ics += `BEGIN:VEVENT\nDTSTART:${st}\nDTEND:${en}\nSUMMARY:${formData.number} - ${m.label}\nLOCATION:${selectedFacility?.name || ''}\nEND:VEVENT\n`
    })
    ics += 'END:VCALENDAR'
    const l = document.createElement('a')
    l.href = window.URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    l.download = `${formData.number}_agenda.ics`
    l.click()
    toast.success('Calendário (.ics) exportado!')
  }

  const removeMilestone = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).filter((m) => m.id !== id),
    }))
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl md:max-w-2xl overflow-y-auto w-full">
        <SheetHeader className="pb-4">
          <SheetTitle>{study ? 'Detalhes do Estudo' : 'Novo Estudo Clínico'}</SheetTitle>
          <SheetDescription>Informações gerais, cronograma e documentos anexos.</SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="geral" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="geral">Geral</TabsTrigger>
            <TabsTrigger value="cronograma">Cronograma</TabsTrigger>
            <TabsTrigger value="documentos">Documentos</TabsTrigger>
          </TabsList>

          <TabsContent value="geral" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Número do Estudo</Label>
                <Input
                  value={formData.number}
                  onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                  placeholder="EST-000"
                  disabled={isIntern}
                />
              </div>
              <div className="space-y-2">
                <Label>Aprovação CEUA</Label>
                <Input
                  value={formData.ceua}
                  onChange={(e) => setFormData({ ...formData, ceua: e.target.value })}
                  placeholder="CEUA-123"
                  disabled={isIntern}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Investigador Principal</Label>
              <Input
                value={formData.investigator}
                onChange={(e) => setFormData({ ...formData, investigator: e.target.value })}
                placeholder="Nome do responsável"
                disabled={isIntern}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 border rounded-md bg-muted/30">
              <div className="space-y-2">
                <Label>Total Animais</Label>
                <Input
                  type="number"
                  value={formData.animalsTotal || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, animalsTotal: Number(e.target.value) })
                  }
                  disabled={isIntern}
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
                  disabled={isIntern}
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
                  disabled={isIntern}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Instalação</Label>
                <Select
                  value={formData.facilityId}
                  onValueChange={(v) => setFormData({ ...formData, facilityId: v })}
                  disabled={isIntern}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as Study['status'] })}
                  disabled={isIntern}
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
                <Label>Data Base (Dia 0)</Label>
                <DatePicker
                  date={d0Date}
                  setDate={setD0Date}
                  className="w-full"
                  disabled={isIntern}
                />
              </div>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  onClick={handleExportICS}
                  disabled={!study || !d0Date}
                  className="flex-1 sm:flex-none"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" /> .ics
                </Button>
                {!isIntern && (
                  <Button
                    variant="secondary"
                    onClick={() => toast.success('Cronograma enviado por e-mail para a equipe!')}
                    disabled={!study}
                    className="flex-1 sm:flex-none"
                  >
                    <Mail className="mr-2 h-4 w-4" /> Notificar
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {!isIntern && (
                <div className="flex items-end gap-2">
                  <div className="space-y-2 w-24 shrink-0">
                    <Label>Dia</Label>
                    <Input
                      type="number"
                      value={newMSDay}
                      onChange={(e) => setNewMSDay(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <Label>Evento</Label>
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
              )}

              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Dia</TableHead>
                      <TableHead>Evento</TableHead>
                      <TableHead className="w-32">Data</TableHead>
                      {!isIntern && <TableHead className="w-16"></TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!formData.milestones || formData.milestones.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={isIntern ? 3 : 4}
                          className="text-center text-muted-foreground h-24"
                        >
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
                          {!isIntern && (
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
                          )}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="documentos" className="space-y-4 pt-4">
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept=".pdf"
                id="file-upload"
                className="max-w-xs"
                disabled={isIntern}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const fileInput = document.getElementById('file-upload') as HTMLInputElement
                  if (fileInput && fileInput.files && fileInput.files[0]) {
                    const file = fileInput.files[0]
                    setFormData((prev) => ({
                      ...prev,
                      attachments: [
                        ...(prev.attachments || []),
                        {
                          id: Math.random().toString(36).substring(7),
                          name: file.name,
                          url: URL.createObjectURL(file),
                          uploadedAt: new Date().toISOString(),
                        },
                      ],
                    }))
                    toast.success('Documento anexado com sucesso!')
                    fileInput.value = ''
                  } else {
                    toast.error('Selecione um arquivo PDF primeiro.')
                  }
                }}
                disabled={isIntern}
              >
                Upload
              </Button>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Arquivo</TableHead>
                    <TableHead>Data de Envio</TableHead>
                    <TableHead className="w-16"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!formData.attachments || formData.attachments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center text-muted-foreground h-24">
                        Nenhum documento anexado.
                      </TableCell>
                    </TableRow>
                  ) : (
                    formData.attachments.map((doc) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium text-primary">
                          <a
                            href={doc.url}
                            download={doc.name}
                            className="flex items-center gap-2 hover:underline"
                          >
                            <Download className="h-3 w-3" /> {doc.name}
                          </a>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(doc.uploadedAt), 'dd/MM/yyyy HH:mm')}
                        </TableCell>
                        <TableCell>
                          {!isIntern && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  attachments: prev.attachments?.filter((a) => a.id !== doc.id),
                                }))
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        <SheetFooter className="pt-8">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isIntern ? 'Fechar' : 'Cancelar'}
          </Button>
          {!isIntern && <Button onClick={handleSave}>Salvar Estudo</Button>}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
