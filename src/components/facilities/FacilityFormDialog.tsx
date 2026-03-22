import { useState, useEffect } from 'react'
import { Facility } from '@/lib/types'
import useAppStore from '@/stores/useAppStore'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Switch } from '@/components/ui/switch'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  facilityToEdit?: Facility | null
}

export function FacilityFormDialog({ open, onOpenChange, facilityToEdit }: Props) {
  const { addFacility, updateFacility } = useAppStore()
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')
  const [isUnderMaintenance, setIsUnderMaintenance] = useState(false)

  useEffect(() => {
    if (facilityToEdit) {
      setName(facilityToEdit.name)
      setCapacity(facilityToEdit.capacity.toString())
      setIsUnderMaintenance(!!facilityToEdit.isUnderMaintenance)
    } else {
      setName('')
      setCapacity('')
      setIsUnderMaintenance(false)
    }
  }, [facilityToEdit, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !capacity) {
      toast.error('Preencha todos os campos obrigatórios.')
      return
    }
    const capNum = parseInt(capacity)
    if (isNaN(capNum) || capNum <= 0) {
      toast.error('Capacidade deve ser maior que zero.')
      return
    }

    if (facilityToEdit) {
      updateFacility({ ...facilityToEdit, name, capacity: capNum, isUnderMaintenance })
      toast.success('Instalação atualizada com sucesso.')
    } else {
      addFacility({
        id: Math.random().toString(36).substring(7),
        name,
        capacity: capNum,
        isUnderMaintenance,
      })
      toast.success('Instalação adicionada com sucesso.')
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{facilityToEdit ? 'Editar' : 'Cadastrar'} Instalação</DialogTitle>
          <DialogDescription>
            {facilityToEdit
              ? 'Modifique os detalhes e a manutenção.'
              : 'Adicione um novo local para realização de estudos.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Instalação</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Gatil Central"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="capacity">Capacidade (Total de Vagas)</Label>
            <Input
              id="capacity"
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="Ex: 50"
              min="1"
            />
          </div>
          {facilityToEdit && (
            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="maintenance"
                checked={isUnderMaintenance}
                onCheckedChange={setIsUnderMaintenance}
              />
              <Label htmlFor="maintenance">Em Manutenção (Capacidade 0)</Label>
            </div>
          )}
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Salvar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
