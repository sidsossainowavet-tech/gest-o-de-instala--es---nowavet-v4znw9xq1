import { SidebarTrigger } from '@/components/ui/sidebar'
import { Search, Bell, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import useAppStore from '@/stores/useAppStore'

export default function Header() {
  const { currentUserRole, setCurrentUserRole } = useAppStore()

  return (
    <header className="flex items-center h-16 px-4 shrink-0 border-b bg-background/95 backdrop-blur z-10 gap-4">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1 flex items-center gap-4">
        <div className="relative w-full max-w-md hidden md:flex">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar estudos por número ou CEUA..."
            className="pl-8 bg-muted/50 border-none focus-visible:ring-1"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <Bell className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2 shrink-0">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline-block">{currentUserRole}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setCurrentUserRole('Manager')}>
              Manager
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCurrentUserRole('Researcher')}>
              Researcher
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setCurrentUserRole('Intern')}>Intern</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
