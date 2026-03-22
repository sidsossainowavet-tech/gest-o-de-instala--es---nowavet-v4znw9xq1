import { useNavigate } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Search, Bell, User, LogOut } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import useAppStore from '@/stores/useAppStore'

export default function Header() {
  const { currentUserRole, setCurrentUserRole, currentUser, logout } = useAppStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2)
  }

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
      <div className="flex items-center gap-1 sm:gap-2">
        <Button variant="ghost" size="icon" className="text-muted-foreground">
          <Bell className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full ml-1 sm:ml-2">
              <Avatar className="h-9 w-9 border border-border">
                {currentUser?.avatarUrl && (
                  <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                )}
                <AvatarFallback className="bg-primary/10 text-primary font-medium text-xs">
                  {currentUser ? getInitials(currentUser.name) : <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-1">
            <div className="flex items-center justify-start gap-2 p-2">
              <div className="flex flex-col space-y-1 leading-none">
                {currentUser && <p className="font-medium text-sm">{currentUser.name}</p>}
                {currentUser && (
                  <p className="w-[200px] truncate text-xs text-muted-foreground">
                    {currentUser.email}
                  </p>
                )}
              </div>
            </div>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
              Alternar Papel (Apenas Demo)
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => setCurrentUserRole('Manager')}
              className="justify-between cursor-pointer"
            >
              Administrador
              {currentUserRole === 'Manager' && (
                <span className="h-2 w-2 rounded-full bg-primary" />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setCurrentUserRole('Researcher')}
              className="justify-between cursor-pointer"
            >
              Pesquisador
              {currentUserRole === 'Researcher' && (
                <span className="h-2 w-2 rounded-full bg-primary" />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setCurrentUserRole('Viewer')}
              className="justify-between cursor-pointer"
            >
              Apenas Leitura
              {currentUserRole === 'Viewer' && <span className="h-2 w-2 rounded-full bg-primary" />}
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span className="font-medium">Sair</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
