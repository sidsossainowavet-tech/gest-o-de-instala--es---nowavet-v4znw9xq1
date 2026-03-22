import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  TestTube,
  Building2,
  BarChart2,
  Stethoscope,
  ShieldAlert,
  PieChart,
  Settings,
  Users,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import useAppStore from '@/stores/useAppStore'

export default function AppSidebar() {
  const location = useLocation()
  const { currentUserRole } = useAppStore()

  const items = [
    { title: 'Visão Geral', url: '/', icon: LayoutDashboard },
    { title: 'Estudos Clínicos', url: '/estudos', icon: TestTube },
    { title: 'Instalações', url: '/instalacoes', icon: Building2 },
    { title: 'Relatórios', url: '/relatorios', icon: BarChart2 },
    { title: 'Analytics', url: '/analytics', icon: PieChart },
  ]

  if (currentUserRole === 'Manager') {
    items.push({ title: 'Usuários', url: '/usuarios', icon: Users })
    items.push({ title: 'Auditoria', url: '/auditoria', icon: ShieldAlert })
    items.push({ title: 'Configurações', url: '/settings', icon: Settings })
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
              {items.map((item) => (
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
      </SidebarContent>
    </Sidebar>
  )
}
