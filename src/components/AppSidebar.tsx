import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  TestTube,
  Building2,
  Building,
  BarChart2,
  Stethoscope,
  ShieldAlert,
  PieChart,
  Settings,
  Users,
  CalendarDays,
  LogOut,
  HelpCircle,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import useAppStore from '@/stores/useAppStore'

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()

export default function AppSidebar() {
  const location = useLocation()
  const { currentUserRole, currentUser, logout, hasPermission } = useAppStore()

  const isMasterUser = currentUser?.email === 'sidsossai@nowavet.com.br'

  const mainItems = [
    { title: 'Visão Geral', url: '/', icon: LayoutDashboard },
    { title: 'Estudos Clínicos', url: '/estudos', icon: TestTube },
    { title: 'Instalações', url: '/instalacoes', icon: Building2 },
  ]

  if (hasPermission('viewReports')) {
    mainItems.push({ title: 'Relatório Estruturas', url: '/relatorio-estruturas', icon: Building })
    mainItems.push({ title: 'Relatórios Gerais', url: '/relatorios', icon: BarChart2 })
  }

  if (hasPermission('accessSeasonality')) {
    mainItems.push({ title: 'Analytics', url: '/analytics', icon: PieChart })
  }

  const adminItems = []
  if (currentUserRole === 'Manager') {
    adminItems.push({ title: 'Capacidade Mensal', url: '/capacidade', icon: CalendarDays })

    if (isMasterUser) {
      adminItems.push({ title: 'Usuários', url: '/usuarios', icon: Users })
    }

    adminItems.push({ title: 'Auditoria', url: '/auditoria', icon: ShieldAlert })
    adminItems.push({ title: 'Configurações', url: '/settings', icon: Settings })
  }

  return (
    <Sidebar>
      <SidebarHeader className="flex flex-row items-center gap-2 px-4 py-6 border-b">
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Stethoscope className="size-5" />
        </div>
        <div className="flex flex-col gap-0.5 leading-none">
          <span className="font-semibold text-lg">VetClinical</span>
          <span className="text-xs text-muted-foreground">Scheduler</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {adminItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Administração</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                      <Link to={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>Suporte</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/tutorial'}>
                  <Link to="/tutorial">
                    <HelpCircle />
                    <span>Tutorial e Ajuda</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        {currentUser && (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3 overflow-hidden">
              <Avatar className="h-9 w-9 border border-border">
                {currentUser.avatarUrl && (
                  <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                )}
                <AvatarFallback className="bg-primary/10 text-primary font-medium">
                  {getInitials(currentUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col truncate">
                <span className="text-sm font-medium truncate">{currentUser.name}</span>
                <span className="text-xs text-muted-foreground truncate">{currentUser.role}</span>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
