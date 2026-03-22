import { useState, useEffect, useMemo } from 'react'
import {
  Download,
  Send,
  ShieldCheck,
  Calendar as CalendarIcon,
  CheckCircle2,
  Trash2,
  AlertCircle,
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

import useAppStore from '@/stores/useAppStore'
import { Study, Facility, ChatMessage, DigitalSignature } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { validateFacilityCapacityForPeriod } from '@/lib/facility-utils'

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
  allocatedSlots: 0,
  animalsTotal: 0,
  animalsMale: 0,
  animalsFemale: 0,
  status: 'Pendente',
  investigator: '',
  attachments: [],
  chatMessages: [],
  isScheduleApproved: false,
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
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  const [chatInput, setChatInput] = useState('')

  useEffect(() => {
    if (study && open) {
      setFormData(study)
      setStartDate(study.startDate ? new Date(study.startDate) : null)
      setEndDate(study.endDate ? new Date(study.endDate) : null)
    } else if (open) {
      setFormData({ ...emptyStudy, status: 'Pendente' })
      setStartDate(null)
      setEndDate(null)
    }
  }, [study, open])

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === formData.facilityId),
    [formData.facilityId, facilities],
  )

  const capacityValidation = useMemo(() => {
    if (!startDate || !selectedFacility)
      return {
        isValid: true,
        maxCapacity: 0,
        peakOccupancy: 0,
        overbookedDate: null,
        availableSlots: 0,
      }

    const checkEndDate = endDate || startDate

    return validateFacilityCapacityForPeriod(
      selectedFacility,
      startDate,
      checkEndDate,
      allStudies,
      formData.id,
      Number(formData.allocatedSlots) || 0,
    )
  }, [startDate, endDate, selectedFacility, allStudies, formData.id, formData.allocatedSlots])

  useEffect(() => {
    if (!capacityValidation.isValid && formData.isScheduleApproved) {
      setFormData((prev) => ({ ...prev, isScheduleApproved: false }))
    }
  }, [capacityValidation.isValid, formData.isScheduleApproved])

  const capacityInfo = useMemo(() => {
    if (!startDate) return null
    const month = startDate.getMonth() + 1
    const year = startDate.getFullYear()

    const config = monthlyCapacities.find((c) => c.month === month && c.year === year)
    const usedSlots = allStudies.filter((s) => {
      if (!s.startDate || s.id === formData.id) return false
      const sDate = new Date(s.startDate)
      return sDate.getMonth() + 1 === month && sDate.getFullYear() === year
    }).length

    if (!config) return { configured: false, used: usedSlots, max: 0 }
    return { configured: true, used: usedSlots, max: config.maxSlots }
  }, [startDate, monthlyCapacities, allStudies, formData.id])

  const handleSave = () => {
    const {
      number,
      ceua,
      contractCode,
      animalsTotal,
      animalsMale,
      animalsFemale,
      allocatedSlots,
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

    if (endDate && startDate && endDate < startDate) {
      toast.error('A data final não pode ser anterior à data de início.')
      return
    }

    if (startDate && !capacityValidation.isValid) {
      toast.error(
        `Não é possível salvar: Capacidade da instalação excedida em ${
          capacityValidation.overbookedDate
            ? format(capacityValidation.overbookedDate, 'dd/MM/yyyy')
            : ''
        }. Vagas disponíveis na data: ${capacityValidation.availableSlots}, Solicitadas: ${
          formData.allocatedSlots || 0
        }.`,
      )
      return
    }

    const totalAllocated = Number(allocatedSlots) || 0
    let newConclusionDate = formData.conclusionDate

    if (formData.status === 'Concluído' && study?.status !== 'Concluído') {
      newConclusionDate = new Date().toISOString()
    } else if (formData.status !== 'Concluído') {
      newConclusionDate = null
    }

    if (startDate && capacityInfo?.configured && capacityInfo.used + 1 > capacityInfo.max) {
      if (
        !confirm(
          `Aviso: O limite de novos estudos neste mês (${capacityInfo.max}) será excedido. Deseja continuar?`,
        )
      ) {
        return
      }
    }

    onSave({
      ...(formData as Study),
      id: formData.id || Math.random().toString(36).substring(7),
      startDate: startDate ? startDate.toISOString() : null,
      endDate: endDate ? endDate.toISOString() : null,
      conclusionDate: newConclusionDate,
      animalsTotal: Number(animalsTotal) || 0,
      allocatedSlots: totalAllocated,
      animalsMale: Number(animalsMale) || 0,
      animalsFemale: Number(animalsFemale) || 0,
      attachments: formData.attachments || [],
      chatMessages: formData.chatMessages || [],
      isScheduleApproved: !!formData.isScheduleApproved,
    })

    toast.success(study ? 'Estudo salvo com sucesso.' : 'Estudo submetido com sucesso.')
    onOpenChange(false)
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

        {startDate && selectedFacility && !capacityValidation.isValid && (
          <Alert variant="destructive" className="bg-red-50 border-red-200 mb-6">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">Capacidade da Instalação Excedida</AlertTitle>
            <AlertDescription className="text-red-700 text-xs mt-1">
              Não é possível salvar: Capacidade da instalação excedida em{' '}
              <span className="font-semibold">
                {capacityValidation.overbookedDate
                  ? format(capacityValidation.overbookedDate, 'dd/MM/yyyy')
                  : ''}
              </span>
              . Vagas disponíveis na data:{' '}
              <span className="font-semibold">{capacityValidation.availableSlots}</span>,
              Solicitadas: <span className="font-semibold">{formData.allocatedSlots || 0}</span>.
            </AlertDescription>
          </Alert>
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
                />
              </div>
              <div className="space-y-2">
                <Label>Código do Contrato</Label>
                <Input
                  value={formData.contractCode || ''}
                  onChange={(e) => setFormData({ ...formData, contractCode: e.target.value })}
                  placeholder="Ex: CTR-123"
                />
              </div>
              <div className="space-y-2">
                <Label>Código da CEUA</Label>
                <Input
                  value={formData.ceua || ''}
                  onChange={(e) => setFormData({ ...formData, ceua: e.target.value })}
                  placeholder="Ex: CEUA-123"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Investigador Principal</Label>
              <Select
                value={formData.investigator}
                onValueChange={(v) => setFormData({ ...formData, investigator: v })}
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
                <Label>Vagas Alocadas</Label>
                <Input
                  type="number"
                  value={formData.allocatedSlots ?? ''}
                  onChange={(e) =>
                    setFormData({ ...formData, allocatedSlots: Number(e.target.value) })
                  }
                  placeholder="Capacidade"
                />
              </div>
              <div className="space-y-2">
                <Label>Total de Animais</Label>
                <Input
                  type="number"
                  value={formData.animalsTotal ?? ''}
                  onChange={(e) =>
                    setFormData({ ...formData, animalsTotal: Number(e.target.value) })
                  }
                  placeholder="Qtd Animais"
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
                />
              </div>
              <div className="col-span-4 mt-1 text-xs text-muted-foreground flex items-center bg-background p-2 rounded border">
                <strong>Dica:</strong> É possível alocar mais animais do que as vagas da instalação,
                considerando que o sistema gerencia a capacidade primariamente por vagas ocupadas.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Instalação</Label>
                <Select
                  value={formData.facilityId}
                  onValueChange={(v) => setFormData({ ...formData, facilityId: v })}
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
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between bg-muted/50 p-4 rounded-lg border">
                <div>
                  <h4 className="font-medium text-sm">Validação do Cronograma</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Confirme as datas de início e término do estudo.
                  </p>
                </div>
                {formData.isScheduleApproved ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100"
                    onClick={() => setFormData((prev) => ({ ...prev, isScheduleApproved: false }))}
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" /> Aprovado
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!!(startDate && selectedFacility && !capacityValidation.isValid)}
                    onClick={() => {
                      if (!startDate) {
                        toast.error('Selecione uma data de início antes de aprovar o cronograma.')
                        return
                      }
                      if (!capacityValidation.isValid) {
                        toast.error(
                          `Não é possível confirmar: Capacidade da instalação excedida em ${
                            capacityValidation.overbookedDate
                              ? format(capacityValidation.overbookedDate, 'dd/MM/yyyy')
                              : ''
                          }. Vagas disponíveis na data: ${capacityValidation.availableSlots}, Solicitadas: ${formData.allocatedSlots || 0}.`,
                        )
                        return
                      }
                      setFormData((prev) => ({ ...prev, isScheduleApproved: true }))
                      toast.success('Datas do cronograma aprovadas com sucesso.')
                    }}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Confirmar Datas
                  </Button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 items-start bg-accent/30 p-6 rounded-lg border border-accent">
              <div className="space-y-2 flex-1 w-full">
                <Label className="flex items-center gap-2 font-semibold">
                  <CalendarIcon className="h-4 w-4 text-primary" /> Dia de Início
                </Label>
                <DatePicker
                  date={startDate}
                  setDate={setStartDate}
                  className="w-full bg-background"
                />
              </div>
              <div className="space-y-2 flex-1 w-full">
                <Label className="flex items-center gap-2 font-semibold">
                  <CalendarIcon className="h-4 w-4 text-primary" /> Dia Final
                </Label>
                <DatePicker date={endDate} setDate={setEndDate} className="w-full bg-background" />
              </div>
            </div>

            {startDate && capacityInfo && (
              <div className="bg-background p-4 rounded-lg border shadow-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-medium text-sm">
                    Estudos permitidos no Mês de Início ({format(startDate, 'MM/yyyy')})
                  </span>
                  <span className="text-xs text-muted-foreground font-semibold">
                    {capacityInfo.configured
                      ? `${Math.max(0, capacityInfo.max - capacityInfo.used)} slots de estudos disponíveis`
                      : 'Não configurada'}
                  </span>
                </div>
                {capacityInfo.configured && (
                  <Progress
                    value={Math.min((capacityInfo.used / capacityInfo.max) * 100, 100)}
                    className={`h-2 mt-3 ${capacityInfo.used >= capacityInfo.max ? '[&>div]:bg-destructive' : ''}`}
                  />
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {capacityInfo.used} estudos já agendados para iniciar este mês.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="documentos" className="space-y-4 pt-4">
            <div className="flex items-center gap-4">
              <Input type="file" accept=".pdf" id="file-upload" className="max-w-xs" />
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
                            >
                              Assinar
                            </Button>
                          )}
                        </TableCell>
                        <TableCell>
                          {!doc.signature && (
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
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={!!(startDate && selectedFacility && !capacityValidation.isValid)}
          >
            {study ? 'Salvar Alterações' : 'Submeter Estudo'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
