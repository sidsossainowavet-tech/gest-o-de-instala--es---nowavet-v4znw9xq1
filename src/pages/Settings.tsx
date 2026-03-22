import { useState, useEffect } from 'react'
import { Download, Cloud, BellRing, Smartphone, Target } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import useAppStore from '@/stores/useAppStore'

export default function Settings() {
  const store = useAppStore()
  const [isBackingUp, setIsBackingUp] = useState(false)

  const [occupancyGoal, setOccupancyGoal] = useState(store.globalSettings.occupancyGoal.toString())
  const [smsPhone, setSmsPhone] = useState(store.globalSettings.smsPhone)
  const [enableSms, setEnableSms] = useState(store.globalSettings.enableSms)
  const [extremeUrgency, setExtremeUrgency] = useState(store.globalSettings.extremeUrgencyAlerts)

  if (store.currentUserRole !== 'Manager') {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Acesso negado. Apenas Managers podem acessar as configurações globais.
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
        settings: store.globalSettings,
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

  const handleSaveSettings = () => {
    store.updateGlobalSettings({
      occupancyGoal: parseInt(occupancyGoal) || 85,
      smsPhone,
      enableSms,
      extremeUrgencyAlerts: extremeUrgency,
    })
    toast.success('Configurações do sistema atualizadas.')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Configurações do Sistema
        </h1>
        <p className="text-muted-foreground mt-1">
          Gerencie os alertas, metas e backups da plataforma.
        </p>
      </div>

      <Tabs defaultValue="alertas" className="w-full">
        <TabsList className="grid w-full md:w-[400px] grid-cols-2 mb-6">
          <TabsTrigger value="alertas">Alertas e Metas</TabsTrigger>
          <TabsTrigger value="backup">Backup de Dados</TabsTrigger>
        </TabsList>

        <TabsContent value="alertas" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> Metas de Ocupação
                </CardTitle>
                <CardDescription>
                  Defina a meta ideal de ocupação das instalações físicas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Ocupação Alvo (%)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={occupancyGoal}
                    onChange={(e) => setOccupancyGoal(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    O sistema alertará automaticamente se a ocupação global se afastar desta meta.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BellRing className="h-5 w-5 text-primary" /> Notificações de Urgência
                </CardTitle>
                <CardDescription>
                  Configure o envio de alertas críticos (liberação de vagas, estouro de capacidade).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-base">Eventos de Extrema Urgência</Label>
                    <p className="text-xs text-muted-foreground">
                      Disparar alertas se a capacidade for excedida ou vagas ociosas.
                    </p>
                  </div>
                  <Switch checked={extremeUrgency} onCheckedChange={setExtremeUrgency} />
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5 flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-muted-foreground" />
                      <Label>Habilitar Envio de SMS</Label>
                    </div>
                    <Switch
                      checked={enableSms}
                      onCheckedChange={setEnableSms}
                      disabled={!extremeUrgency}
                    />
                  </div>

                  {enableSms && extremeUrgency && (
                    <div className="space-y-2 animate-fade-in-up">
                      <Label>Telefone Celular do Administrador</Label>
                      <Input
                        placeholder="+55 11 99999-9999"
                        value={smsPhone}
                        onChange={(e) => setSmsPhone(e.target.value)}
                      />
                      <p className="text-[10px] text-muted-foreground">
                        Utilizado exclusivamente para alertas classificados como "Extrema Urgência".
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings}>Salvar Configurações</Button>
          </div>
        </TabsContent>

        <TabsContent value="backup">
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-5 w-5 text-primary" /> Cloud Backup & Export
              </CardTitle>
              <CardDescription>
                Gere um arquivo JSON contendo todos os dados do sistema (Estudos, Instalações,
                Usuários, Configurações e Logs).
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
                    <Download className="mr-2 h-4 w-4" /> Gerar Backup Completo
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
        </TabsContent>
      </Tabs>
    </div>
  )
}
