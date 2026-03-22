import { useState } from 'react'
import { Plus, LayoutGrid, List as ListIcon } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { FacilityFormDialog } from '@/components/facilities/FacilityFormDialog'
import { FacilityHistoryDialog } from '@/components/facilities/FacilityHistoryDialog'
import { FacilityDeleteDialog } from '@/components/facilities/FacilityDeleteDialog'
import { FacilityWaitlistDialog } from '@/components/facilities/FacilityWaitlistDialog'
import { FacilityGrid } from '@/components/facilities/FacilityGrid'
import { FacilityTable } from '@/components/facilities/FacilityTable'
import { Facility } from '@/lib/types'

export default function Facilities() {
  const { currentUserRole } = useAppStore()
  const [view, setView] = useState('grid')
  const [formOpen, setFormOpen] = useState(false)

  const [editFacility, setEditFacility] = useState<Facility | null>(null)
  const [historyFacility, setHistoryFacility] = useState<Facility | null>(null)
  const [deleteFacilityId, setDeleteFacilityId] = useState<string | null>(null)
  const [waitlistFacility, setWaitlistFacility] = useState<Facility | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Instalações
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie a capacidade, manutenção e ocupação dos espaços.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v)}>
            <ToggleGroupItem value="grid" aria-label="Grid View">
              <LayoutGrid className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="table" aria-label="Table View">
              <ListIcon className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>

          {currentUserRole === 'Manager' && (
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Nova Instalação
            </Button>
          )}
        </div>
      </div>

      {view === 'grid' ? (
        <FacilityGrid
          onEdit={setEditFacility}
          onHistory={setHistoryFacility}
          onDelete={setDeleteFacilityId}
          onWaitlist={setWaitlistFacility}
        />
      ) : (
        <FacilityTable
          onEdit={setEditFacility}
          onHistory={setHistoryFacility}
          onDelete={setDeleteFacilityId}
          onWaitlist={setWaitlistFacility}
        />
      )}

      <FacilityFormDialog
        open={formOpen || !!editFacility}
        onOpenChange={(o) => {
          if (!o) {
            setFormOpen(false)
            setEditFacility(null)
          }
        }}
        facilityToEdit={editFacility}
      />
      <FacilityHistoryDialog
        facility={historyFacility}
        onOpenChange={(o) => !o && setHistoryFacility(null)}
      />
      <FacilityDeleteDialog
        id={deleteFacilityId}
        onOpenChange={(o) => !o && setDeleteFacilityId(null)}
      />
      <FacilityWaitlistDialog
        facility={waitlistFacility}
        open={!!waitlistFacility}
        onOpenChange={(o) => !o && setWaitlistFacility(null)}
      />
    </div>
  )
}
