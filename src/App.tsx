import { useState, useEffect } from 'react'
import { Header } from '@/components/Header'
import { Overview } from '@/pages/Overview'
import { Analytics } from '@/pages/Analytics'
import { ActionPlans } from '@/pages/ActionPlans'
import { Timeline } from '@/pages/Timeline'
import { Reports } from '@/pages/Reports'
import { Sectors } from '@/pages/Sectors'
import { Login } from '@/pages/Login'
import type { ActionPlan, Sector } from '@/types'
import { mockActionPlans, mockSectors } from '@/data/mockData'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { LayoutDashboard, BarChart3, Table, Calendar, FileText, Building2, LogOut, Shield } from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { getCurrentUser, logoutUser, isAuthenticated as checkAuth } from '@/lib/auth'

export function App() {
  // Estados com salvamento automático no localStorage
  const [actions, setActions] = useLocalStorage<ActionPlan[]>('actionPlans', mockActionPlans)
  const [sectors, setSectors] = useLocalStorage<Sector[]>('sectors', mockSectors)

  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [forceUpdate, setForceUpdate] = useState(0)

  // Verificar se há usuário logado ao iniciar
  useEffect(() => {
    setIsAuthenticated(checkAuth())
  }, [forceUpdate])

  const handleActionAdd = (action: Omit<ActionPlan, 'id' | 'createdAt'>) => {
    const newAction: ActionPlan = {
      ...action,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    setActions([...actions, newAction])
  }

  const handleActionEdit = (id: string, updates: Partial<ActionPlan>) => {
    setActions(actions.map(action => {
      if (action.id === id) {
        // Atualizar cor do setor se o setor mudou
        if (updates.sector && updates.sector !== action.sector) {
          const newSector = sectors.find(s => s.name === updates.sector)
          return { ...action, ...updates, sectorColor: newSector?.color || action.sectorColor }
        }
        return { ...action, ...updates }
      }
      return action
    }))
  }

  const handleActionDelete = (id: string) => {
    setActions(actions.filter(action => action.id !== id))
  }

  const handleSectorAdd = (sector: Omit<Sector, 'id'>) => {
    const newSector: Sector = {
      ...sector,
      id: Date.now().toString(),
    }
    setSectors([...sectors, newSector])
  }

  const handleSectorEdit = (id: string, updates: Partial<Sector>) => {
    setSectors(sectors.map(sector => {
      if (sector.id === id) {
        const updatedSector = { ...sector, ...updates }
        // Atualizar cor nas ações deste setor
        if (updates.color) {
          setActions(actions.map(action =>
            action.sector === sector.name
              ? { ...action, sectorColor: updates.color! }
              : action
          ))
        }
        return updatedSector
      }
      return sector
    }))
  }

  const handleSectorDelete = (id: string) => {
    setSectors(sectors.filter(sector => sector.id !== id))
  }

  const handleLogin = () => {
    setForceUpdate(prev => prev + 1)
  }

  const handleLogout = () => {
    logoutUser()
    setIsAuthenticated(false)
    toast.info('Você saiu do sistema')
  }

  const actionsCount = actions.reduce((acc, action) => {
    acc[action.sector] = (acc[action.sector] || 0) + 1
    return acc
  }, {} as { [key: string]: number })

  // Se não estiver autenticado, mostrar tela de login
  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster />
      </>
    )
  }

  const currentUser = getCurrentUser()

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Header />
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <span className="text-xs sm:text-sm text-muted-foreground">
                <strong className="block sm:inline">{currentUser?.fullName}</strong>
              </span>
              {currentUser?.role === 'gestor' && (
                <Badge variant="secondary" className="w-fit">
                  <Shield className="h-3 w-3 mr-1" />
                  Gestor
                </Badge>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Visão Geral</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Gráficos</span>
            </TabsTrigger>
            <TabsTrigger value="actions" className="flex items-center gap-2">
              <Table className="h-4 w-4" />
              <span className="hidden sm:inline">Planos de Ação</span>
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Timeline</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Relatórios</span>
            </TabsTrigger>
            <TabsTrigger value="sectors" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Setores</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Overview actions={actions} />
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics actions={actions} sectors={sectors} onSectorUpdate={handleSectorEdit} />
          </TabsContent>

          <TabsContent value="actions">
            <ActionPlans
              actions={actions}
              sectors={sectors}
              onActionAdd={handleActionAdd}
              onActionEdit={handleActionEdit}
              onActionDelete={handleActionDelete}
            />
          </TabsContent>

          <TabsContent value="timeline">
            <Timeline actions={actions} />
          </TabsContent>

          <TabsContent value="reports">
            <Reports actions={actions} sectors={sectors} />
          </TabsContent>

          <TabsContent value="sectors">
            <Sectors
              sectors={sectors}
              onSectorAdd={handleSectorAdd}
              onSectorEdit={handleSectorEdit}
              onSectorDelete={handleSectorDelete}
              actionsCount={actionsCount}
            />
          </TabsContent>
        </Tabs>
      </div>

      <Toaster />
    </div>
  )
}

export default App