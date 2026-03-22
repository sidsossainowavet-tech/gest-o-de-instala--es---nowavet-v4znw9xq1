import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Stethoscope, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      toast.error('Preencha o e-mail para continuar.')
      return
    }

    setIsLoading(true)

    setTimeout(() => {
      setIsLoading(false)
      toast.success('Link de recuperação enviado para seu e-mail!')
      // For demo purposes, we automatically redirect to the reset page
      setTimeout(() => navigate('/redefinir-senha'), 1500)
    }, 1000)
  }

  return (
    <div className="flex min-h-screen w-full bg-background animate-fade-in">
      <div className="flex w-full flex-col justify-center items-center p-8 bg-slate-50/50 dark:bg-background">
        <div className="mx-auto flex w-full max-w-[400px] flex-col justify-center space-y-8">
          <div className="flex flex-col space-y-2 text-center">
            <div className="flex justify-center mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
                <Stethoscope className="h-8 w-8" />
              </div>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Recuperar Senha
            </h1>
            <p className="text-sm text-muted-foreground">
              Digite seu e-mail para receber um link de redefinição de senha.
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
              <Button type="submit" className="w-full font-medium" disabled={isLoading}>
                {isLoading ? 'Enviando...' : 'Enviar link de recuperação'}
              </Button>
            </form>
          </div>

          <div className="text-center">
            <Button variant="link" asChild className="text-muted-foreground hover:text-primary">
              <Link to="/login">
                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Login
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
