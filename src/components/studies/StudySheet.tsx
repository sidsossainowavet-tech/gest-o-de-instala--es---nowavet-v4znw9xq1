import { useState, useEffect, useMemo } from 'react'
import {
  Plus,
  Trash2,
  Calendar as CalendarIcon,
  Download,
  Send,
  ShieldCheck,
  PenTool,
  Upload,
} from 'lucide-react'
import { format, addDays } from 'date-fns'
import { toast } from 'sonner'

import useAppStore from '@/stores/useAppStore'
import { Study, Milestone, Facility, ChatMessage, DigitalSignature } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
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
import { ScheduleImportDialog } from './ScheduleImportDialog'
import { isStudyActiveOrQuarantined, isStudyQuarantined } from '@/lib/facility-utils'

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
  contractCode: '',
  ceua: '',
  availableSpots: 0,
  animalsTotal: 0,
  animalsMale: 0,
  animalsFemale: 0,
  status: 'Pendente',
  investigator: '',
  milestones: [],
  attachments: [],
  chatMessages: [],
}

export function StudySheet({
  open,
  onOpenChange,
  study,
  facilities,
  allStudies,
  onSave,
}: StudySheetProps) {
  const { currentUserRole, updateStudy, users, monthlyCapacities, hasPermission } = useAppStore()

  const canManage = hasPermission('manageStudies')

  const [formData, setFormData] = useState<Partial<Study>>(emptyStudy)
  const [d0Date, setD0Date] = useState<Date | null>(null)

  const [newMSLabel, setNewMSLabel] = useState('')
  const [newMSDay, setNewMSDay] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [importOpen, setImportOpen] = useState(false)

  useEffect(() => {
    if (study && open) {
      setFormData(study)
      setD0Date(study.d0Date ? new Date(study.d0Date) : null)
    } else if (open) {
      setFormData({ ...emptyStudy, status: 'Pendente' })
      setD0Date(null)
    }
  }, [study, open])

  const currentOccupied = useMemo(() => {
    if (!formData.facilityId) return 0
    return allStudies
      .filter(
        (s) =>
          s.facilityId === formData.facilityId &&
          s.id !== formData.id &&
          isStudyActiveOrQuarantined(s),
      )
      .reduce((acc, s) => acc + s.animalsTotal, 0)
  }, [formData.facilityId, formData.id, allStudies])

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === formData.facilityId),
    [formData.facilityId, facilities],
  )

  const capacityInfo = useMemo(() => {
    if (!d0Date) return null
    const month = d0Date.getMonth() + 1
    const year = d0Date.getFullYear()

    const config = monthlyCapacities.find((c) => c.month === month && c.year === year)
    const usedSlots = allStudies.filter((s) => {
      if (!s.d0Date || s.id === formData.id) return false
      const sDate = new Date(s.d0Date)
      return sDate.getMonth() + 1 === month && sDate.getFullYear() === year
    }).length

    if (!config) return { configured: false, used: usedSlots, max: 0 }
    return { configured: true, used: usedSlots, max: config.maxSlots }
  }, [d0Date, monthlyCapacities, allStudies, formData.id])

  const isScheduleSigned = !!formData.scheduleSignature
  const canEditSchedule = canManage && !isScheduleSigned

  const handleSave = () => {
    const {
      number,
      ceua,
      contractCode,
      animalsTotal,
      animalsMale,
      animalsFemale,
      availableSpots,
      facilityId,
      investigator,
    } = formData

    if (!number?.trim() && !ceua?.trim() && !contractCode?.trim()) {
      toast.error(
        'Preencha pelo menos um código: Código do Estudo, Código do Contrato ou Código da CEUA.',
      )
      return
    }

    if (!facilityId || !investigator) {
      toast.error('Preencha todos os campos obrigatórios gerais (Instalação, Investigador).')
      return
    }

    if (Number(animalsMale) + Number(animalsFemale) !== Number(animalsTotal)) {
      toast.error('A soma de machos e fêmeas deve ser igual ao Número de animais.')
      return
    }

    const totalAnimais = Number(animalsTotal) || 0
    const vagasDisp = Number(availableSpots) || 0

    if (totalAnimais > vagasDisp) {
      toast.error('O "Número de animais" não pode ser maior que as "Vagas disponíveis".')
      return
    }

    let newConclusionDate = formData.conclusionDate
    if (formData.status === 'Concluído' && study?.status !== 'Concluído') {
      newConclusionDate = new Date().toISOString()
    } else if (formData.status !== 'Concluído') {
      newConclusionDate = null
    }

    if (['Ativo', 'Concluído'].includes(formData.status || '') && selectedFacility) {
      const willOccupy =
        formData.status === 'Ativo' ||
        (formData.status === 'Concluído' &&
          newConclusionDate &&
          isStudyQuarantined({
            ...formData,
            status: 'Concluído',
            conclusionDate: newConclusionDate,
          } as Study))

      if (willOccupy && currentOccupied + totalAnimais > selectedFacility.capacity) {
        toast.error(
          `Conflito de Capacidade! A instalação possui ${currentOccupied} vagas ocupadas/em quarentena. Capacidade total: ${selectedFacility.capacity}. O limite seria excedido.`,
        )
        return
      }
    }

    if (d0Date && capacityInfo?.configured && capacityInfo.used + 1 > capacityInfo.max) {
      if (
        !confirm(
          `Aviso: O limite de atividades para este mês (${capacityInfo.max}) será excedido. Deseja continuar?`,
        )
      ) {
        return
      }
    }

    onSave({
      ...(formData as Study),
      id: formData.id || Math.random().toString(36).substring(7),
      d0Date: d0Date ? d0Date.toISOString() : null,
      conclusionDate: newConclusionDate,
      animalsTotal: totalAnimais,
      availableSpots: vagasDisp,
      animalsMale: Number(animalsMale) || 0,
      animalsFemale: Number(animalsFemale) || 0,
      milestones: formData.milestones || [],
      attachments: formData.attachments || [],
      chatMessages: formData.chatMessages || [],
    })

    toast.success(study ? 'Estudo salvo com sucesso.' : 'Estudo submetido para aprovação.')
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

  const handleImportMilestones = (imported: Milestone[]) => {
    setFormData((prev) => ({
      ...prev,
      milestones: [...(prev.milestones || []), ...imported].sort(
        (a, b) => a.dayOffset - b.dayOffset,
      ),
    }))
  }

  const handleExportICS = () => {
    if (!study || !d0Date) return
    let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\n'
    ;(formData.milestones || []).forEach((m) => {
      const mD = addDays(d0Date, m.dayOffset)
      const st = format(mD, "yyyyMMdd'T'100000")
      const en = format(mD, "yyyyMMdd'T'110000")
      ics += `BEGIN:VEVENT\nDTSTART:${st}\nDTEND:${en}\nSUMMARY:${formData.number || formData.contractCode || formData.ceua} - ${m.label}\nLOCATION:${selectedFacility?.name || ''}\nEND:VEVENT\n`
    })
    ics += 'END:VCALENDAR'
    const l = document.createElement('a')
    l.href = window.URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    l.download = `${formData.number || 'cronograma'}_agenda.ics`
    l.click()
    toast.success('Calendário (.ics) exportado!')
  }

  const removeMilestone = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      milestones: (prev.milestones || []).filter((m) => m.id !== id),
    }))
  }

  const handleSendChat = () => {
    if (!chatInput.trim()) return
    const newMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderName:
        users.find((u) => u.id === useAppStore.getState().currentUser?.id)?.name || 'Usuário',
      senderRole: currentUserRole,
      text: chatInput,
      timestamp: new Date().toISOString(),
    }
    const newMessages = [...(formData.chatMessages || []), newMsg]
    const updatedStudy = { ...formData, chatMessages: newMessages } as Study
    setFormData(updatedStudy)
    setChatInput('')

    if (formData.id) {
      updateStudy(updatedStudy)
    }
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="sm:max-w-xl md:max-w-3xl overflow-y-auto w-full">
          <SheetHeader className="pb-4">
            <SheetTitle>
              {study ? 'Detalhes do Estudo' : 'Novo Estudo Clínico'}
              {formData.status === 'Pendente' && (
                <Badge className="ml-3 bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-300">
                  Pendente de Aprovação
                </Badge>
              )}
              {formData.status === 'Rejeitado' && (
                <Badge className="ml-3 bg-red-100 text-red-800 hover:bg-red-100 border-red-300">
                  Rejeitado
                </Badge>
              )}
            </SheetTitle>
            <SheetDescription>Informações gerais, cronograma e documentos anexos.</SheetDescription>
          </SheetHeader>

          {formData.status === 'Rejeitado' && formData.rejectionReason && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-md mb-4 text-sm">
              <span className="font-semibold block mb-1">Motivo da Rejeição:</span>
              {formData.rejectionReason}
            </div>
          )}

          <Tabs defaultValue="geral" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="geral">Geral</TabsTrigger>
              <TabsTrigger value="cronograma">Cronograma</TabsTrigger>
              <TabsTrigger value="documentos">Documentos</TabsTrigger>
              <TabsTrigger value="chat">Discussão</TabsTrigger>
            </TabsList>

            <TabsContent value="geral" className="space-y-4 pt-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Código do Estudo</Label>
                  <Input
                    value={formData.number || ''}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    placeholder="Ex: EST-000"
                    disabled={!canManage}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Código do Contrato</Label>
                  <Input
                    value={formData.contractCode || ''}
                    onChange={(e) => setFormData({ ...formData, contractCode: e.target.value })}
                    placeholder="Ex: CTR-123"
                    disabled={!canManage}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Código da CEUA</Label>
                  <Input
                    value={formData.ceua || ''}
                    onChange={(e) => setFormData({ ...formData, ceua: e.target.value })}
                    placeholder="Ex: CEUA-123"
                    disabled={!canManage}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Investigador Principal</Label>
                <Select
                  value={formData.investigator}
                  onValueChange={(v) => setFormData({ ...formData, investigator: v })}
                  disabled={!canManage}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um investigador..." />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.name}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            {u.avatarUrl && <AvatarImage src={u.avatarUrl} />}
                            <AvatarFallback className="text-[10px]">
                              {getInitials(u.name)}
                            </AvatarFallback>
                          </Avatar>
                          {u.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 gap-4 p-4 border rounded-md bg-muted/30">
                <div className="space-y-2">
                  <Label>Vagas disponíveis</Label>
                  <Input
                    type="number"
                    value={formData.availableSpots ?? ''}
                    onChange={(e) =>
                      setFormData({ ...formData, availableSpots: Number(e.target.value) })
                    }
                    disabled={!canManage}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número de animais</Label>
                  <Input
                    type="number"
                    value={formData.animalsTotal ?? ''}
                    onChange={(e) =>
                      setFormData({ ...formData, animalsTotal: Number(e.target.value) })
                    }
                    disabled={!canManage}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Machos</Label>
                  <Input
                    type="number"
                    value={formData.animalsMale ?? ''}
                    onChange={(e) =>
                      setFormData({ ...formData, animalsMale: Number(e.target.value) })
                    }
                    disabled={!canManage}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fêmeas</Label>
                  <Input
                    type="number"
                    value={formData.animalsFemale ?? ''}
                    onChange={(e) =>
                      setFormData({ ...formData, animalsFemale: Number(e.target.value) })
                    }
                    disabled={!canManage}
                  />
                </div>

                {formData.availableSpots !== undefined && formData.availableSpots > 0 ? (
                  <div className="col-span-4 mt-2 bg-background p-3 rounded border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Ocupação de Vagas do Estudo:
                    </span>
                    <div className="flex items-center gap-4 text-xs sm:text-sm">
                      <span>
                        Disponíveis:{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {formData.availableSpots}
                        </strong>
                      </span>
                      <span>
                        Alocados:{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {formData.animalsTotal || 0}
                        </strong>
                      </span>
                      <span className="bg-muted px-2 py-1 rounded">
                        Restantes:{' '}
                        <strong
                          className={
                            Number(formData.availableSpots) - Number(formData.animalsTotal || 0) < 0
                              ? 'text-destructive'
                              : 'text-emerald-600'
                          }
                        >
                          {Number(formData.availableSpots) - Number(formData.animalsTotal || 0)}
                        </strong>
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Instalação</Label>
                  <Select
                    value={formData.facilityId}
                    onValueChange={(v) => setFormData({ ...formData, facilityId: v })}
                    disabled={!canManage}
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
                    onValueChange={(v) =>
                      setFormData({ ...formData, status: v as Study['status'] })
                    }
                    disabled={currentUserRole !== 'Manager'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendente">Pendente</SelectItem>
                      <SelectItem value="Planejado">Planejado</SelectItem>
                      <SelectItem value="Ativo">Ativo</SelectItem>
                      <SelectItem value="Concluído">Concluído</SelectItem>
                      <SelectItem value="Rejeitado">Rejeitado</SelectItem>
                    </SelectContent>
                  </Select>
                  {currentUserRole !== 'Manager' && (
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Apenas Admins podem alterar o status manualmente.
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="cronograma" className="space-y-6 pt-4">
              <div className="flex items-center justify-between bg-muted/50 p-4 rounded-lg border">
                <div>
                  <h4 className="font-medium text-sm">Aprovação do Cronograma</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Requer assinatura digital para validação e bloqueio de edições.
                  </p>
                </div>
                {isScheduleSigned ? (
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs font-semibold">
                        {formData.scheduleSignature?.signedBy}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {formData.scheduleSignature?.timestamp
                          ? format(
                              new Date(formData.scheduleSignature.timestamp),
                              'dd/MM/yyyy HH:mm',
                            )
                          : ''}
                      </p>
                    </div>
                    <Badge className="bg-emerald-500 hover:bg-emerald-600 border-emerald-600 text-white">
                      <ShieldCheck className="mr-1 h-3 w-3" /> Verificado
                    </Badge>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const user = users.find(
                        (u) => u.id === useAppStore.getState().currentUser?.id,
                      )
                      const signature: DigitalSignature = {
                        signedBy: user?.name || 'Usuário Sistema',
                        role: currentUserRole,
                        timestamp: new Date().toISOString(),
                      }
                      setFormData((prev) => ({ ...prev, scheduleSignature: signature }))
                      toast.success('Cronograma assinado digitalmente.')
                    }}
                    disabled={!canManage}
                  >
                    <PenTool className="mr-2 h-4 w-4" /> Assinar e Aprovar
                  </Button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start bg-accent/30 p-4 rounded-lg border border-accent">
                <div className="space-y-2 flex-1 w-full">
                  <Label>Data Base (Dia 0)</Label>
                  <DatePicker
                    date={d0Date}
                    setDate={setD0Date}
                    className="w-full"
                    disabled={!canEditSchedule}
                  />
                  {capacityInfo && (
                    <div className="mt-3 bg-background p-3 rounded border text-sm">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-medium">
                          Capacidade do Mês ({format(d0Date!, 'MM/yyyy')})
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {capacityInfo.configured
                            ? `${capacityInfo.max - capacityInfo.used} vagas disponíveis`
                            : 'Não configurada'}
                        </span>
                      </div>
                      {capacityInfo.configured && (
                        <Progress
                          value={Math.min((capacityInfo.used / capacityInfo.max) * 100, 100)}
                          className={`h-2 mt-2 ${capacityInfo.used >= capacityInfo.max ? '[&>div]:bg-destructive' : ''}`}
                        />
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {capacityInfo.used} estudos já agendados para este mês.
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setImportOpen(true)}
                    disabled={!canEditSchedule}
                    className="flex-1 sm:flex-none"
                  >
                    <Upload className="mr-2 h-4 w-4" /> Importar CSV
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleExportICS}
                    disabled={!study || !d0Date}
                    className="flex-1 sm:flex-none"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" /> .ics
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {canEditSchedule && (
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
                        {canEditSchedule && <TableHead className="w-16"></TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {!formData.milestones || formData.milestones.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={canEditSchedule ? 4 : 3}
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
                            {canEditSchedule && (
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
                  disabled={!canManage}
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
                  disabled={!canManage}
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
                      <TableHead>Status</TableHead>
                      <TableHead className="w-16"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!formData.attachments || formData.attachments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground h-24">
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
                            {doc.signature ? (
                              <Badge
                                variant="outline"
                                className="text-emerald-600 border-emerald-300"
                              >
                                <ShieldCheck className="mr-1 h-3 w-3" /> Assinado
                              </Badge>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const user = users.find(
                                    (u) => u.id === useAppStore.getState().currentUser?.id,
                                  )
                                  const signature: DigitalSignature = {
                                    signedBy: user?.name || 'Usuário Sistema',
                                    role: currentUserRole,
                                    timestamp: new Date().toISOString(),
                                  }
                                  setFormData((prev) => ({
                                    ...prev,
                                    attachments: prev.attachments?.map((d) =>
                                      d.id === doc.id ? { ...d, signature } : d,
                                    ),
                                  }))
                                  toast.success('Documento assinado digitalmente.')
                                }}
                                disabled={!canManage}
                              >
                                Assinar
                              </Button>
                            )}
                          </TableCell>
                          <TableCell>
                            {canManage && !doc.signature && (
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

            <TabsContent value="chat" className="pt-4 flex flex-col h-[400px]">
              <ScrollArea className="flex-1 border rounded-md p-4 bg-muted/20 mb-4">
                <div className="space-y-4">
                  {!formData.chatMessages || formData.chatMessages.length === 0 ? (
                    <div className="text-center text-muted-foreground text-sm py-8">
                      Nenhuma mensagem nesta discussão.
                    </div>
                  ) : (
                    formData.chatMessages.map((msg) => {
                      const user = users.find((u) => u.name === msg.senderName)
                      return (
                        <div
                          key={msg.id}
                          className={`flex gap-3 ${msg.senderRole === currentUserRole ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          <Avatar className="h-8 w-8">
                            {user?.avatarUrl && <AvatarImage src={user.avatarUrl} />}
                            <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
                              {getInitials(msg.senderName)}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            className={`flex flex-col ${msg.senderRole === currentUserRole ? 'items-end' : 'items-start'} max-w-[70%]`}
                          >
                            <div className="flex items-baseline gap-2 mb-1">
                              <span className="text-xs font-medium">{msg.senderName}</span>
                              <span className="text-[10px] text-muted-foreground">
                                {format(new Date(msg.timestamp), 'HH:mm')}
                              </span>
                            </div>
                            <div
                              className={`text-sm p-3 rounded-lg shadow-sm ${msg.senderRole === currentUserRole ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-background border rounded-tl-none'}`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </ScrollArea>
              <div className="flex gap-2 shrink-0">
                <Input
                  placeholder="Escreva uma mensagem..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  disabled={!formData.id && !study}
                />
                <Button onClick={handleSendChat} disabled={!formData.id && !study}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              {!formData.id && !study && (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Salve o estudo primeiro para habilitar o chat.
                </p>
              )}
            </TabsContent>
          </Tabs>

          <SheetFooter className="pt-8 mt-auto">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {!canManage ? 'Fechar' : 'Cancelar'}
            </Button>
            {canManage && (
              <Button onClick={handleSave}>
                {study ? 'Salvar Alterações' : 'Submeter Estudo'}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <ScheduleImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={handleImportMilestones}
      />
    </>
  )
}
