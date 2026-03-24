import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Stethoscope } from 'lucide-react'
import useAppStore from '@/stores/useAppStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const { login, isAuthenticated } = useAppStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true })
    }
  }, [isAuthenticated, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Preencha todos os campos para continuar.')
      return
    }

    setIsLoading(true)

    try {
      // Artificial delay for UX while awaiting potential cloud operations
      const [success] = await Promise.all([
        login(email, password),
        new Promise((resolve) => setTimeout(resolve, 800)),
      ])

      if (success) {
        toast.success('Autenticação realizada com sucesso!')
        navigate('/')
      } else {
        toast.error('E-mail ou senha incorretos.')
      }
    } catch (error) {
      toast.error('Ocorreu um erro ao conectar com o serviço de autenticação.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-background animate-fade-in">
      <div className="relative hidden w-1/2 flex-col bg-slate-900 p-10 text-white lg:flex justify-between overflow-hidden">
        <div className="absolute inset-0 bg-slate-900/90 z-0">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.1),_transparent_60%)]" />
        </div>

        <div className="relative z-20 flex items-center text-2xl font-bold tracking-tight gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
            <Stethoscope className="h-7 w-7" />
          </div>
          <div className="flex flex-col">
            <span>VetClinical</span>
            <span className="text-sm font-medium text-slate-400 -mt-1">Scheduler</span>
          </div>
        </div>

        <div className="relative z-20 mb-12">
          <blockquote className="space-y-4">
            <p className="text-2xl font-medium leading-relaxed max-w-lg">
              "A plataforma definitiva para gestão de estudos clínicos, controle de instalações e
              cronogramas experimentais."
            </p>
            <footer className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                <span className="text-sm font-bold text-slate-300">GC</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Gestão Clínica</span>
                <span className="text-xs text-slate-400">Eficiência & Segurança</span>
              </div>
            </footer>
          </blockquote>
        </div>
      </div>

      <div className="flex w-full lg:w-1/2 flex-col justify-center items-center p-8 bg-slate-50/50 dark:bg-background">
        <div className="mx-auto flex w-full max-w-[400px] flex-col justify-center space-y-8">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="flex lg:hidden justify-center mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                <Stethoscope className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Acessar conta
            </h1>
            <p className="text-sm text-muted-foreground">
              Insira suas credenciais para continuar ao painel
            </p>
          </div>

          <div className="bg-card p-6 sm:p-8 rounded-xl border shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail corporativo</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nome@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                  className="bg-background"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Senha de acesso</Label>
                  <Link
                    to="/esqueci-a-senha"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Esqueci minha senha
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                  className="bg-background"
                />
              </div>
              <Button type="submit" className="w-full font-medium" disabled={isLoading}>
                {isLoading ? 'Autenticando...' : 'Entrar'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
