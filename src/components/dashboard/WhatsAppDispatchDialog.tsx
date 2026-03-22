import { useState, useMemo } from 'react'
import { format, addDays, isSameDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { MessageCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DatePicker } from '@/components/ui/date-picker'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WhatsAppDispatchDialog({ open, onOpenChange }: Props) {
  const { users, studies } = useAppStore()
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [selectedUserId, setSelectedUserId] = useState<string>('')

  const selectedUser = users.find((u) => u.id === selectedUserId)

  const scheduleText = useMemo(() => {
    if (!selectedUser || !date) return ''

    const investigatorStudies = studies.filter(
      (s) => s.investigator === selectedUser.name && s.status === 'Ativo' && s.d0Date,
    )

    let activities: { time: string; name: string; studyNum: string }[] = []

    investigatorStudies.forEach((study) => {
      const d0 = new Date(study.d0Date!)
      study.milestones.forEach((m) => {
        const mDate = addDays(d0, m.dayOffset)
        if (isSameDay(mDate, date)) {
          activities.push({ time: '08:00', name: m.label, studyNum: study.number })
        }
      })
    })

    if (activities.length === 0) {
      return `Nenhuma atividade agendada para ${format(date, 'dd/MM/yyyy')}.`
    }

    let msg = `Hello ${selectedUser.name}, here is your schedule for ${format(date, 'dd/MM/yyyy')}:\n\n`
    activities.forEach((a) => {
      msg += `[${a.time}] - ${a.name} (${a.studyNum})\n`
    })

    return msg
  }, [selectedUser, date, studies])

  const handleSend = () => {
    if (!selectedUser?.phone) {
      toast.error('O usuário selecionado não possui número de WhatsApp cadastrado.')
      return
    }
    if (!scheduleText || scheduleText.startsWith('Nenhuma')) {
      toast.warning('Nenhuma atividade para enviar na data selecionada.')
      return
    }
    const encoded = encodeURIComponent(scheduleText)
    const phone = selectedUser.phone.replace(/\D/g, '')
    window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-500" />
            Notificação WhatsApp
          </DialogTitle>
          <DialogDescription>
            Envie a agenda de atividades diárias diretamente para o investigador.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Data do Cronograma</Label>
            <DatePicker date={date} setDate={setDate} className="w-full" />
          </div>

          <div className="space-y-2">
            <Label>Investigador</Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um membro da equipe..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name} {u.phone ? `(${u.phone})` : '(Sem telefone)'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedUser && (
            <div className="space-y-2">
              <Label>Mensagem a ser enviada</Label>
              <Textarea
                readOnly
                value={scheduleText}
                className="h-32 bg-muted/50 font-mono text-sm resize-none focus-visible:ring-0"
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSend}
            disabled={!selectedUser?.phone || !date || scheduleText.startsWith('Nenhuma')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Enviar Mensagem
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
