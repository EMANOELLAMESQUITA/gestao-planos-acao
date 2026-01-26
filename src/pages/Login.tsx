import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Lock, User } from 'lucide-react'
import { toast } from 'sonner'

interface LoginProps {
  onLogin: (username: string) => void
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim() || !password.trim()) {
      toast.error('Preencha todos os campos')
      return
    }

    // Obter usuários salvos
    const users = JSON.parse(localStorage.getItem('users') || '{}')

    if (isRegistering) {
      // Modo de registro
      if (users[username]) {
        toast.error('Usuário já existe', {
          description: 'Escolha outro nome de usuário'
        })
        return
      }

      // Salvar novo usuário
      users[username] = password
      localStorage.setItem('users', JSON.stringify(users))
      localStorage.setItem('currentUser', username)

      toast.success('Cadastro realizado com sucesso!', {
        description: 'Você já está logado'
      })

      onLogin(username)
    } else {
      // Modo de login
      if (!users[username]) {
        toast.error('Usuário não encontrado', {
          description: 'Verifique o nome de usuário'
        })
        return
      }

      if (users[username] !== password) {
        toast.error('Senha incorreta', {
          description: 'Tente novamente'
        })
        return
      }

      localStorage.setItem('currentUser', username)
      toast.success('Login realizado com sucesso!')
      onLogin(username)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-center text-2xl">
            {isRegistering ? 'Criar Conta' : 'Login'}
          </CardTitle>
          <p className="text-center text-muted-foreground text-sm mt-2">
            {isRegistering
              ? 'Crie sua conta para acessar o sistema'
              : 'Entre com suas credenciais'
            }
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuário</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Digite seu usuário"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              {isRegistering ? 'Criar Conta' : 'Entrar'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsRegistering(!isRegistering)}
                className="text-sm text-primary hover:underline"
              >
                {isRegistering
                  ? 'Já tem uma conta? Faça login'
                  : 'Não tem conta? Cadastre-se'
                }
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
