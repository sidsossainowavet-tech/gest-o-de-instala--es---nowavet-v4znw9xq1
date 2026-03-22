import { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export default function Facilities() {
  const { facilities, studies, addFacility } = useAppStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [capacity, setCapacity] = useState('')

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !capacity) {
      toast.error('Preencha todos os campos obrigatórios.')
      return
    }
    const capNum = parseInt(capacity)
    if (isNaN(capNum) || capNum <= 0) {
      toast.error('Capacidade deve ser um número maior que zero.')
      return
    }

    addFacility({
      id: Math.random().toString(36).substring(7),
      name,
      capacity: capNum,
    })

    toast.success('Instalação adicionada com sucesso.')
    setOpen(false)
    setName('')
    setCapacity('')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Instalações
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie a capacidade e ocupação dos espaços.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Nova Instalação
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cadastrar Instalação</DialogTitle>
              <DialogDescription>
                Adicione um novo local para realização de estudos clínicos.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-4">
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
                />
              </div>
              <DialogFooter className="pt-4">
                <Button type="submit">Salvar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {facilities.map((facility) => {
          const occupied = studies
            .filter((s) => s.status === 'Ativo' && s.facilityId === facility.id)
            .reduce((acc, s) => acc + s.animalsTotal, 0)

          const activeStudiesCount = studies.filter(
            (s) => s.status === 'Ativo' && s.facilityId === facility.id,
          ).length
          const perc = Math.round((occupied / facility.capacity) * 100)
          const isBlocked = perc >= 100

          return (
            <Card
              key={facility.id}
              className={isBlocked ? 'border-destructive/50 bg-destructive/5' : ''}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{facility.name}</CardTitle>
                  <Badge variant={isBlocked ? 'destructive' : 'secondary'}>
                    {isBlocked ? 'Lotado' : 'Disponível'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ocupação</span>
                      <span className="font-medium">{perc}%</span>
                    </div>
                    <Progress
                      value={perc}
                      className={`h-2 ${isBlocked ? '[&>div]:bg-destructive' : ''}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Animais</span>
                      <div className="flex items-center font-medium">
                        <Users className="mr-2 h-4 w-4 text-primary" />
                        {occupied} / {facility.capacity}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-muted-foreground">Estudos Ativos</span>
                      <div className="font-medium">{activeStudiesCount}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
