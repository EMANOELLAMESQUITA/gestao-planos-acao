import { Card, CardContent } from '@/components/ui/card'
import { Target, Clock, CheckCircle2, AlertCircle, Zap, Users, Calendar } from 'lucide-react'
import { ActionPlan } from '@/types'
import { Badge } from '@/components/ui/badge'

interface OverviewProps {
  actions: ActionPlan[]
}

export function Overview({ actions }: OverviewProps) {
  const totalActions = actions.length
  const inProgress = actions.filter(a => a.status === 'Em Andamento').length
  const completed = actions.filter(a => a.status === 'Concluído').length
  const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

  const today = new Date()
  const delayed = actions.filter(a => {
    const deadline = new Date(a.deadline)
    return deadline < today && a.status !== 'Concluído' && a.status !== 'Cancelado'
  }).length

  const highPriority = actions.filter(a => a.priority === 'Alta' || a.priority === 'Crítica').length
  const criticalPending = actions.filter(a => a.priority === 'Crítica' && a.status === 'Pendente').length

  const responsibles = new Set(actions.map(a => a.responsible)).size

  const upcomingDeadlines = actions
    .filter(a => a.status !== 'Concluído' && a.status !== 'Cancelado')
    .map(a => {
      const deadline = new Date(a.deadline)
      const diff = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      return diff
    })
    .filter(d => d >= 0)
    .sort((a, b) => a - b)

  const nextDelivery = upcomingDeadlines.length > 0 ? upcomingDeadlines[0] : 0

  const statusCounts = {
    Pendente: actions.filter(a => a.status === 'Pendente').length,
    'Em Andamento': inProgress,
    Concluído: completed,
    Cancelado: actions.filter(a => a.status === 'Cancelado').length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Visão Geral</h2>
        <p className="text-muted-foreground">Acompanhe suas principais métricas e indicadores</p>
      </div>

      {/* Primeira linha - 4 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{totalActions}</div>
            <div className="text-sm font-medium mt-1">Total de Ações</div>
            <div className="text-xs text-muted-foreground mt-1">
              {totalActions > 0 ? `${inProgress + completed} ativas no momento` : 'Nenhuma ação criada'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{inProgress}</div>
            <div className="text-sm font-medium mt-1">Em Andamento</div>
            <div className="text-xs text-muted-foreground mt-1">
              {inProgress === 1 ? '1 aguardando início' : `${statusCounts.Pendente} aguardando início`}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="text-sm font-medium text-green-600 dark:text-green-400">
                ↗ {completionRate}%
              </div>
            </div>
            <div className="text-3xl font-bold">{completionRate}%</div>
            <div className="text-sm font-medium mt-1">Taxa de Conclusão</div>
            <div className="text-xs text-muted-foreground mt-1">
              {completed === 1 ? '1 ação concluída' : `${completed} ações concluídas`}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <AlertCircle className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{delayed}</div>
            <div className="text-sm font-medium mt-1">Ações Atrasadas</div>
            <div className="text-xs text-muted-foreground mt-1">
              {delayed === 0 ? 'Nenhuma ação atrasada' : 'Requer atenção'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Segunda linha - 3 cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                <Zap className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{highPriority}</div>
            <div className="text-sm font-medium mt-1">Alta Prioridade</div>
            <div className="text-xs text-muted-foreground mt-1">
              {highPriority === 1 ? '1 crítica, 1 alta' : `${actions.filter(a => a.priority === 'Crítica').length} críticas, ${actions.filter(a => a.priority === 'Alta').length} altas`}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{responsibles}</div>
            <div className="text-sm font-medium mt-1">Responsáveis</div>
            <div className="text-xs text-muted-foreground mt-1">
              {responsibles === 1 ? '1 pessoa envolvida' : `${responsibles} pessoas envolvidas`}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold">{nextDelivery}d</div>
            <div className="text-sm font-medium mt-1">Próxima Entrega</div>
            <div className="text-xs text-muted-foreground mt-1">
              {nextDelivery === 0 ? 'Nenhuma pendente' : 'Dias restantes'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview - 4 cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
              <span className="text-sm font-medium">Pendente</span>
            </div>
            <div className="text-3xl font-bold">{statusCounts.Pendente}</div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-blue-500"></div>
              <span className="text-sm font-medium">Em Andamento</span>
            </div>
            <div className="text-3xl font-bold">{statusCounts['Em Andamento']}</div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-green-500"></div>
              <span className="text-sm font-medium">Concluído</span>
            </div>
            <div className="text-3xl font-bold">{statusCounts.Concluído}</div>
          </CardContent>
        </Card>

        <Card className="bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-gray-500"></div>
              <span className="text-sm font-medium">Cancelado</span>
            </div>
            <div className="text-3xl font-bold">{statusCounts.Cancelado}</div>
          </CardContent>
        </Card>
      </div>

      {/* Atenção Necessária */}
      {criticalPending > 0 && (
        <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              <div>
                <div className="font-semibold text-red-900 dark:text-red-100">Atenção Necessária</div>
                <div className="text-sm text-red-700 dark:text-red-300">
                  {criticalPending} ação crítica pendente
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
