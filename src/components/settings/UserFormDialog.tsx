import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SystemUser } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { UploadCloud, X, Shield } from 'lucide-react'
import { toast } from 'sonner'

const DAYS = [
  { id: 1, label: 'Seg' },
  { id: 2, label: 'Ter' },
  { id: 3, label: 'Qua' },
  { id: 4, label: 'Qui' },
  { id: 5, label: 'Sex' },
  { id: 6, label: 'Sáb' },
  { id: 0, label: 'Dom' },
]

const formSchema = z
  .object({
    name: z.string().min(1, 'O Nome Completo é obrigatório'),
    email: z.string().min(1, 'O Email é obrigatório').email('Formato de email inválido'),
    phone: z.string().min(1, 'O WhatsApp / Telefone é obrigatório'),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    avatarUrl: z.string().optional(),
    role: z.enum(['Manager', 'Researcher', 'Intern', 'Technician', 'Viewer']),
    schedule: z.object({
      isRestricted: z.boolean(),
      allowedDays: z.array(z.number()),
      startTime: z.string(),
      endTime: z.string(),
    }),
    permissions: z
      .object({
        viewReports: z.boolean(),
        manageStudies: z.boolean(),
        accessSeasonality: z.boolean(),
        exportPdf: z.boolean(),
        shareReports: z.boolean(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.password || data.confirmPassword) {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'As senhas não coincidem',
          path: ['confirmPassword'],
        })
      }
    }

    if (data.schedule.isRestricted) {
      if (data.schedule.allowedDays.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Selecione pelo menos um dia',
          path: ['schedule.allowedDays'],
        })
      }
      if (data.schedule.startTime >= data.schedule.endTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Início deve ser menor que o fim',
          path: ['schedule.endTime'],
        })
      }
    }
  })

type UserFormValues = z.infer<typeof formSchema>

interface Props {
  user: SystemUser | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: UserFormValues) => void
}

export function UserFormDialog({ user, open, onOpenChange, onSave }: Props) {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const form = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      avatarUrl: '',
      role: 'Viewer',
      schedule: {
        isRestricted: false,
        allowedDays: [1, 2, 3, 4, 5],
        startTime: '08:00',
        endTime: '18:00',
      },
      permissions: {
        viewReports: true,
        manageStudies: false,
        accessSeasonality: false,
        exportPdf: false,
        shareReports: false,
      },
    },
  })

  const isRestricted = form.watch('schedule.isRestricted')
  const currentRole = form.watch('role')

  useEffect(() => {
    if (open) {
      if (user) {
        form.reset({
          ...user,
          password: '',
          confirmPassword: '',
          permissions: user.permissions || {
            viewReports: true,
            manageStudies: false,
            accessSeasonality: false,
            exportPdf: false,
            shareReports: false,
          },
        })
        setAvatarPreview(user.avatarUrl || null)
      } else {
        form.reset({
          name: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
          avatarUrl: '',
          role: 'Viewer',
          schedule: {
            isRestricted: false,
            allowedDays: [1, 2, 3, 4, 5],
            startTime: '08:00',
            endTime: '18:00',
          },
          permissions: {
            viewReports: true,
            manageStudies: false,
            accessSeasonality: false,
            exportPdf: false,
            shareReports: false,
          },
        })
        setAvatarPreview(null)
      }
    }
  }, [open, user, form])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast.error('O arquivo deve ter no máximo 2MB.')
      return
    }

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast.error('Apenas arquivos JPG ou PNG são suportados.')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      setAvatarPreview(base64)
      form.setValue('avatarUrl', base64)
    }
    reader.readAsDataURL(file)
  }

  const onSubmit = (data: UserFormValues) => {
    if (!user && (!data.password || data.password.length < 8)) {
      form.setError('password', {
        type: 'manual',
        message: 'Senha é obrigatória para novos usuários (mínimo 8 caracteres)',
      })
      return
    }
    if (user && data.password && data.password.length < 8) {
      form.setError('password', {
        type: 'manual',
        message: 'A senha deve ter no mínimo 8 caracteres',
      })
      return
    }
    onSave(data)
  }

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()

  const permissionsList = [
    {
      key: 'viewReports',
      label: 'Visualizar Relatórios',
      desc: 'Acesso aos dashboards básicos de ocupação.',
    },
    {
      key: 'manageStudies',
      label: 'Criar/Editar Estudos',
      desc: 'Permite criar novos estudos e editar dados.',
    },
    {
      key: 'accessSeasonality',
      label: 'Analytics e Sazonalidade',
      desc: 'Acesso à aba Analytics e dados anuais.',
    },
    {
      key: 'exportPdf',
      label: 'Exportar PDF',
      desc: 'Habilita botões de download de PDF nos relatórios.',
    },
    {
      key: 'shareReports',
      label: 'Compartilhar Relatórios',
      desc: 'Permite enviar via WhatsApp ou E-mail.',
    },
  ] as const

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user ? 'Editar Colaborador' : 'Novo Colaborador'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Tabs defaultValue="geral" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="geral">Geral</TabsTrigger>
                <TabsTrigger value="horarios">Horários</TabsTrigger>
                <TabsTrigger value="permissoes">Permissões</TabsTrigger>
              </TabsList>

              <TabsContent value="geral" className="space-y-4 pt-4">
                <div className="flex flex-col items-center gap-4 py-4 border rounded-lg bg-slate-50/50">
                  <Avatar className="h-20 w-20 shadow-sm border">
                    {avatarPreview && <AvatarImage src={avatarPreview} alt="Avatar Preview" />}
                    <AvatarFallback className="text-xl bg-primary/10 text-primary">
                      {form.watch('name') ? getInitials(form.watch('name')) : '??'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Input
                        type="file"
                        accept="image/png, image/jpeg"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleImageUpload}
                      />
                      <Button type="button" variant="outline" size="sm">
                        <UploadCloud className="mr-2 h-4 w-4" /> Enviar Foto
                      </Button>
                    </div>
                    {avatarPreview && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={() => {
                          setAvatarPreview(null)
                          form.setValue('avatarUrl', '')
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground">JPG ou PNG. Max 2MB.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="João da Silva" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="joao@vetclinical.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp / Telefone</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+55 11 99999-9999" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Papel Principal</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione um papel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Manager">Administrador</SelectItem>
                            <SelectItem value="Viewer">Apenas Leitura</SelectItem>
                            <SelectItem value="Researcher">Pesquisador</SelectItem>
                            <SelectItem value="Technician">Técnico</SelectItem>
                            <SelectItem value="Intern">Estagiário</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Senha {user && '(opcional para manter atual)'}</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Mínimo 8 caracteres" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirmar Senha</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Repita a senha" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>

              <TabsContent value="horarios" className="pt-4">
                <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-900/50 space-y-4">
                  <FormField
                    control={form.control}
                    name="schedule.isRestricted"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between space-y-0">
                        <div className="space-y-0.5">
                          <FormLabel>Restringir Horário de Acesso</FormLabel>
                          <p className="text-xs text-muted-foreground">
                            Define janelas específicas para login no sistema.
                          </p>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {isRestricted && (
                    <div className="space-y-4 pt-2 border-t">
                      <FormField
                        control={form.control}
                        name="schedule.allowedDays"
                        render={() => (
                          <FormItem>
                            <FormLabel>Dias Permitidos</FormLabel>
                            <div className="flex flex-wrap gap-4 pt-1">
                              {DAYS.map((day) => (
                                <FormField
                                  key={day.id}
                                  control={form.control}
                                  name="schedule.allowedDays"
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                      <FormControl>
                                        <Checkbox
                                          checked={field.value?.includes(day.id)}
                                          onCheckedChange={(checked) =>
                                            checked
                                              ? field.onChange([...field.value, day.id])
                                              : field.onChange(
                                                  field.value?.filter((v) => v !== day.id),
                                                )
                                          }
                                        />
                                      </FormControl>
                                      <FormLabel className="font-normal text-sm cursor-pointer">
                                        {day.label}
                                      </FormLabel>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="schedule.startTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hora Inicial</FormLabel>
                              <FormControl>
                                <Input type="time" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="schedule.endTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hora Final</FormLabel>
                              <FormControl>
                                <Input type="time" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="permissoes" className="pt-4">
                <div className="border rounded-lg bg-card overflow-hidden">
                  <div className="p-4 border-b bg-muted/30">
                    <h3 className="font-medium flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" /> Permissões Customizadas
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {currentRole === 'Manager'
                        ? 'Administradores possuem acesso total por padrão. As opções abaixo são ignoradas.'
                        : 'Defina as capacidades exatas deste usuário na plataforma.'}
                    </p>
                  </div>
                  <div className="p-4 space-y-4">
                    {permissionsList.map((perm) => (
                      <FormField
                        key={perm.key}
                        control={form.control}
                        name={`permissions.${perm.key}`}
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                              <FormLabel className="text-sm">{perm.label}</FormLabel>
                              <p className="text-xs text-muted-foreground">{perm.desc}</p>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={currentRole === 'Manager'}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <DialogFooter className="pt-4">
              <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar Usuário</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
