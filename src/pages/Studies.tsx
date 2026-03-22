import { useState } from 'react'
import {
  Plus,
  Edit2,
  Calendar as CalendarIcon,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { format } from 'date-fns'

import useAppStore from '@/stores/useAppStore'
import { Study } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StudySheet } from '@/components/studies/StudySheet'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { validateFacilityCapacityForPeriod } from '@/lib/facility-utils'

export default function Studies() {
  const {
    studies,
    facilities,
    addStudy,
    updateStudy,
    deleteStudy,
    hasPermission,
    currentUserRole,
  } = useAppStore()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedStudy, setSelectedStudy] = useState<Study | null>(null)

  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; study: Study | null }>({
    open: false,
    study: null,
  })
  const [rejectReason, setRejectReason] = useState('')

  const canManage = hasPermission('manageStudies')
  const isManager = currentUserRole === 'Manager'

  const handleEdit = (study: Study) => {
    setSelectedStudy(study)
    setSheetOpen(true)
  }

  const handleNew = () => {
    setSelectedStudy(null)
    setSheetOpen(true)
  }

  const handleSave = (study: Study) => {
    if (selectedStudy) {
      updateStudy(study)
    } else {
      addStudy(study)
    }
  }

  const handleApprove = (study: Study) => {
    if (study.startDate && study.facilityId) {
      const facility = facilities.find((f) => f.id === study.facilityId)
      if (facility) {
        const validation = validateFacilityCapacityForPeriod(
          facility,
          new Date(study.startDate),
          study.endDate ? new Date(study.endDate) : new Date(study.startDate),
          studies,
          study.id,
          study.allocatedSlots || 0,
        )
        if (!validation.isValid) {
          toast.error(
            `Não é possível aprovar: Capacidade da instalação excedida em ${format(validation.overbookedDate!, 'dd/MM/yyyy')}. Vagas disponíveis: ${validation.availableSlots}, Solicitadas: ${study.allocatedSlots}`,
          )
          return
        }
      }
    }

    updateStudy({ ...study, status: 'Planejado' })
    toast.success(
      `Estudo ${study.number || study.contractCode || study.ceua} aprovado com sucesso! Agora ele pode ser alocado.`,
    )
  }

  const confirmReject = () => {
    if (rejectDialog.study) {
      updateStudy({
        ...rejectDialog.study,
        status: 'Rejeitado',
        rejectionReason: rejectReason,
      })
      toast.info(
        `Estudo ${rejectDialog.study.number || rejectDialog.study.contractCode || rejectDialog.study.ceua} foi rejeitado.`,
      )
      setRejectDialog({ open: false, study: null })
      setRejectReason('')
    }
  }

  const getStatusBadge = (status: Study['status']) => {
    switch (status) {
      case 'Pendente':
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-300">
            Pendente
          </Badge>
        )
      case 'Ativo':
        return (
          <Badge
            variant="default"
            className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
          >
            Ativo
          </Badge>
        )
      case 'Planejado':
        return (
          <Badge variant="outline" className="text-slate-500 border-slate-300">
            Planejado
          </Badge>
        )
      case 'Concluído':
        return (
          <Badge variant="secondary" className="bg-slate-100 text-slate-600">
            Concluído
          </Badge>
        )
      case 'Rejeitado':
        return (
          <Badge
            variant="destructive"
            className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
          >
            Rejeitado
          </Badge>
        )
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Estudos Clínicos
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as aprovações, alocação em vagas e cronogramas relativos.
          </p>
        </div>
        {canManage && (
          <Button onClick={handleNew}>
            <Plus className="mr-2 h-4 w-4" /> Novo Estudo
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-muted/20">
              <TableRow>
                <TableHead>Identificação</TableHead>
                <TableHead>Instalação</TableHead>
                <TableHead>Vagas / Animais</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Período Clínico</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-32 text-muted-foreground">
                    Nenhum estudo cadastrado.
                  </TableCell>
                </TableRow>
              ) : (
                studies.map((study) => (
                  <TableRow key={study.id} className="hover:bg-slate-50/50 dark:hover:bg-muted/10">
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        {study.number && (
                          <div className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            Código: {study.number}
                          </div>
                        )}
                        {study.contractCode && (
                          <div className="text-sm text-slate-700 dark:text-slate-300">
                            Contrato: {study.contractCode}
                          </div>
                        )}
                        {study.ceua && (
                          <div className="text-xs text-muted-foreground">CEUA: {study.ceua}</div>
                        )}
                        {!study.number && !study.contractCode && !study.ceua && (
                          <div className="text-sm italic text-muted-foreground">
                            Sem identificação
                          </div>
                        )}

                        {study.status === 'Rejeitado' && study.rejectionReason && (
                          <span
                            className="text-[10px] bg-red-100 text-red-700 px-1.5 rounded truncate max-w-[200px] mt-1 inline-block"
                            title={study.rejectionReason}
                          >
                            Motivo: {study.rejectionReason}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {facilities.find((f) => f.id === study.facilityId)?.name || 'N/A'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary">
                            {study.allocatedSlots} vagas
                          </span>
                        </div>
                        {study.animalsTotal > 0 && (
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            {study.animalsTotal} animais ({study.animalsMale}M /{' '}
                            {study.animalsFemale}F)
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(study.status)}</TableCell>
                    <TableCell>
                      {study.startDate || study.endDate ? (
                        <div className="flex flex-col gap-1 text-sm text-slate-600 dark:text-slate-400">
                          {study.startDate && (
                            <span className="flex items-center">
                              Início: {format(new Date(study.startDate), 'dd/MM/yyyy')}
                            </span>
                          )}
                          {study.endDate && (
                            <span className="flex items-center">
                              Final: {format(new Date(study.endDate), 'dd/MM/yyyy')}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">Não definido</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      {isManager && study.status === 'Pendente' && (
                        <div className="inline-flex gap-1 mr-2 border-r pr-2 border-border/50">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-emerald-600 hover:bg-emerald-50"
                            onClick={() => handleApprove(study)}
                            title="Aprovar"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:bg-red-50"
                            onClick={() => setRejectDialog({ open: true, study })}
                            title="Rejeitar"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(study)}>
                        {!canManage ? (
                          <>
                            <Eye className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Ver</span>
                          </>
                        ) : (
                          <>
                            <Edit2 className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Editar</span>
                          </>
                        )}
                      </Button>
                      {isManager && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive ml-1"
                          onClick={() => deleteStudy(study.id)}
                        >
                          <Trash2 className="h-4 w-4 sm:mr-2" />{' '}
                          <span className="hidden sm:inline">Excluir</span>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <StudySheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        study={selectedStudy}
        facilities={facilities}
        allStudies={studies}
        onSave={handleSave}
      />

      <Dialog
        open={rejectDialog.open}
        onOpenChange={(o) => !o && setRejectDialog({ open: false, study: null })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Estudo</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Você está rejeitando a solicitação do estudo{' '}
              <strong>
                {rejectDialog.study?.number ||
                  rejectDialog.study?.contractCode ||
                  rejectDialog.study?.ceua}
              </strong>
              . Por favor, informe o motivo para o requisitante (opcional).
            </p>
            <Textarea
              placeholder="Ex: Capacidade insuficiente neste período..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog({ open: false, study: null })}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmReject}>
              Rejeitar Solicitação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
