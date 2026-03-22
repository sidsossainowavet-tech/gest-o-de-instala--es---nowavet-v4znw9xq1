import { useState } from 'react'
import { Download, Cloud } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'
import { UserManagement } from '@/components/settings/UserManagement'

export default function Settings() {
  const store = useAppStore()
  const [isBackingUp, setIsBackingUp] = useState(false)

  if (store.currentUserRole !== 'Manager') {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Acesso negado. Apenas Managers podem acessar as configurações.
      </div>
    )
  }

  const handleBackup = () => {
    setIsBackingUp(true)
    setTimeout(() => {
      const data = {
        facilities: store.facilities,
        studies: store.studies,
        auditLogs: store.auditLogs,
        users: store.users,
        exportDate: new Date().toISOString(),
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `vetclinical_backup_${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)

      setIsBackingUp(false)
      toast.success('Backup gerado e baixado com sucesso!')
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Configurações do Sistema
        </h1>
        <p className="text-muted-foreground mt-1">
          Gerencie acessos, backups e preferências globais.
        </p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-4 w-full sm:w-auto grid grid-cols-2 sm:flex">
          <TabsTrigger value="users">Gestão de Usuários</TabsTrigger>
          <TabsTrigger value="backup">Dados & Backup</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="animate-fade-in-up">
          <UserManagement />
        </TabsContent>

        <TabsContent value="backup" className="animate-fade-in-up">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="h-5 w-5 text-primary" /> Cloud Backup & Export
                </CardTitle>
                <CardDescription>
                  Gere um arquivo JSON contendo todos os dados do sistema (Estudos, Instalações,
                  Usuários e Logs).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Utilize esta ferramenta para garantir a segurança externa dos dados ou para
                  auditorias em sistemas de terceiros.
                </p>
                <Button onClick={handleBackup} disabled={isBackingUp} className="w-full sm:w-auto">
                  {isBackingUp ? (
                    'Processando Backup...'
                  ) : (
                    <>
                      <Download className="mr-2 h-4 w-4" /> Gerar Backup
                    </>
                  )}
                </Button>
                {isBackingUp && (
                  <p className="text-sm text-primary flex items-center gap-2 animate-pulse mt-2">
                    Empacotando dados...
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
