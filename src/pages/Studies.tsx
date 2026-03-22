import { useState } from 'react'
import { Plus, Edit2, Calendar as CalendarIcon, Trash2, Eye } from 'lucide-react'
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

export default function Studies() {
  const { studies, facilities, addStudy, updateStudy, deleteStudy, currentUserRole } = useAppStore()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedStudy, setSelectedStudy] = useState<Study | null>(null)

  const isIntern = currentUserRole === 'Intern'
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

  const getStatusBadge = (status: Study['status']) => {
    switch (status) {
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
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Estudos Clínicos
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as aprovações, alocação animal e cronogramas relativos.
          </p>
        </div>
        {!isIntern && (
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
                <TableHead>Número / CEUA</TableHead>
                <TableHead>Instalação</TableHead>
                <TableHead>Animais (M/F)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data D0</TableHead>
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
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {study.number}
                      </div>
                      <div className="text-xs text-muted-foreground">{study.ceua}</div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        {facilities.find((f) => f.id === study.facilityId)?.name || 'N/A'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{study.animalsTotal}</span>
                        <span className="text-xs text-muted-foreground">
                          ({study.animalsMale}M / {study.animalsFemale}F)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(study.status)}</TableCell>
                    <TableCell>
                      {study.d0Date ? (
                        <div className="flex items-center text-sm text-slate-600 dark:text-slate-400">
                          <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                          {format(new Date(study.d0Date), 'dd/MM/yyyy')}
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">Não definido</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(study)}>
                        {isIntern ? (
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
                          className="text-destructive ml-2"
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
    </div>
  )
}
