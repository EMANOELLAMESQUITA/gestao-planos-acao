import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Lock, User, UserCircle, Shield } from 'lucide-react'
import { toast } from 'sonner'
import { registerUser, loginUser, type UserRole } from '@/lib/auth'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface LoginProps {
  onLogin: () => void
}

export function Login({ onLogin }: LoginProps) {
  // Estados do formulário de login
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // Estados do formulário de registro
  const [registerUsername, setRegisterUsername] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [registerFullName, setRegisterFullName] = useState('')
  const [registerRole, setRegisterRole] = useState<UserRole>('usuario')

  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = loginUser(loginUsername, loginPassword)

      if (result.success && result.user) {
        toast.success('Login realizado com sucesso!', {
          description: `Bem-vindo, ${result.user.fullName}!`
        })
        onLogin()
      } else {
        toast.error('Erro no login', {
          description: result.message
        })
      }
    } catch (error) {
      toast.error('Erro inesperado', {
        description: 'Tente novamente mais tarde'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const result = registerUser(
        registerUsername,
        registerPassword,
        registerFullName,
        registerRole
      )

      if (result.success) {
        toast.success('Cadastro realizado!', {
          description: 'Agora você pode fazer login'
        })

        // Limpar formulário
        setRegisterUsername('')
        setRegisterPassword('')
        setRegisterFullName('')
        setRegisterRole('usuario')

        // Fazer login automático
        setTimeout(() => {
          const loginResult = loginUser(registerUsername, registerPassword)
          if (loginResult.success) {
            onLogin()
          }
        }, 500)
      } else {
        toast.error('Erro no cadastro', {
          description: result.message
        })
      }
    } catch (error) {
      toast.error('Erro inesperado', {
        description: 'Tente novamente mais tarde'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="h-8 w-8 text-primary" />
            </div>
          </div>
          <div className="text-center">
            <CardTitle className="text-2xl">Sistema de Planos de Ação</CardTitle>
            <CardDescription className="mt-2">
              Faça login ou crie sua conta para acessar
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Entrar</TabsTrigger>
              <TabsTrigger value="register">Criar Conta</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4 pt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-username">Usuário</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-username"
                      type="text"
                      placeholder="Digite seu usuário"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="pl-10"
                      autoComplete="username"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Digite sua senha"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10"
                      autoComplete="current-password"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="space-y-4 pt-4">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="register-fullname">Nome Completo</Label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-fullname"
                      type="text"
                      placeholder="Digite seu nome completo"
                      value={registerFullName}
                      onChange={(e) => setRegisterFullName(e.target.value)}
                      className="pl-10"
                      autoComplete="name"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-username">Usuário</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-username"
                      type="text"
                      placeholder="Escolha um nome de usuário"
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      className="pl-10"
                      autoComplete="username"
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Use apenas letras e números, sem espaços
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="Crie uma senha"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="pl-10"
                      autoComplete="new-password"
                      disabled={isLoading}
                      required
                      minLength={4}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Mínimo de 4 caracteres
                  </p>
                </div>

                <div className="space-y-3">
                  <Label>Tipo de Acesso</Label>
                  <RadioGroup
                    value={registerRole}
                    onValueChange={(value) => setRegisterRole(value as UserRole)}
                    disabled={isLoading}
                  >
                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent/50 transition-colors">
                      <RadioGroupItem value="usuario" id="role-usuario" />
                      <Label htmlFor="role-usuario" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <div>
                            <div className="font-medium">Usuário</div>
                            <div className="text-xs text-muted-foreground">
                              Acesso básico ao sistema
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent/50 transition-colors">
                      <RadioGroupItem value="gestor" id="role-gestor" />
                      <Label htmlFor="role-gestor" className="flex-1 cursor-pointer">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          <div>
                            <div className="font-medium">Gestor</div>
                            <div className="text-xs text-muted-foreground">
                              Acesso completo e permissões administrativas
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Cadastrando...' : 'Criar Conta'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-4 border-t">
            <p className="text-xs text-center text-muted-foreground">
              Seus dados são salvos localmente no seu dispositivo
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
