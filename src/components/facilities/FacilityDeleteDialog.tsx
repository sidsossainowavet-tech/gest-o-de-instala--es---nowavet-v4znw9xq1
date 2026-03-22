import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import useAppStore from '@/stores/useAppStore'
import { toast } from 'sonner'

interface Props {
  id: string | null
  onOpenChange: (open: boolean) => void
}

export function FacilityDeleteDialog({ id, onOpenChange }: Props) {
  const { deleteFacility } = useAppStore()

  const handleDelete = () => {
    if (id) {
      deleteFacility(id)
      toast.success('Instalação excluída com sucesso.')
      onOpenChange(false)
    }
  }

  return (
    <AlertDialog open={!!id} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir instalação?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação não pode ser desfeita. A instalação será removida permanentemente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
