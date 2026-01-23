import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActionPlan } from '@/types'
import { Calendar, AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface TimelineProps {
  actions: ActionPlan[]
}

export function Timeline({ actions }: TimelineProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const timelineData = useMemo(() => {
    const activeActions = actions.filter(a => a.status !== 'Concluído' && a.status !== 'Cancelado')

    const next30Days = activeActions
      .map(action => {
        const deadline = new Date(action.deadline)
        deadline.setHours(0, 0, 0, 0)
        const daysRemaining = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        return { ...action, daysRemaining }
      })
      .filter(a => a.daysRemaining >= 0 && a.daysRemaining <= 30)
      .sort((a, b) => a.daysRemaining - b.daysRemaining)

    const future = activeActions
      .map(action => {
        const deadline = new Date(action.deadline)
        deadline.setHours(0, 0, 0, 0)
        const daysRemaining = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        return { ...action, daysRemaining }
      })
      .filter(a => a.daysRemaining > 30)
      .sort((a, b) => a.daysRemaining - b.daysRemaining)

    return { next30Days, future }
  }, [actions, today])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Baixa': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'Média': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
      case 'Alta': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'Crítica': return 'bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pendente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Timeline</h2>
        <p className="text-muted-foreground">Visualize os prazos e entregas programadas</p>
      </div>

      {/* Próximos 30 dias */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Próximos 30 dias
          </CardTitle>
        </CardHeader>
        <CardContent>
          {timelineData.next30Days.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma ação programada para os próximos 30 dias
            </div>
          ) : (
            <div className="space-y-4">
              {timelineData.next30Days.map((action) => {
                const isUrgent = action.daysRemaining <= 7
                return (
                  <div
                    key={action.id}
                    className={`p-4 border rounded-lg ${
                      isUrgent
                        ? 'border-red-300 bg-red-50 dark:border-red-900 dark:bg-red-950/20'
                        : 'border-border bg-card'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div
                          className="w-1 h-full rounded-full flex-shrink-0"
                          style={{ backgroundColor: action.sectorColor, minHeight: '60px' }}
                        ></div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {isUrgent && (
                              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                            )}
                            <h3 className="font-semibold">{action.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {action.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" style={{
                              backgroundColor: `${action.sectorColor}20`,
                              borderColor: action.sectorColor,
                              color: action.sectorColor
                            }}>
                              {action.sector}
                            </Badge>
                            <Badge className={getStatusColor(action.status)}>
                              {action.status}
                            </Badge>
                            <Badge className={getPriorityColor(action.priority)}>
                              {action.priority}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              Responsável: {action.responsible}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className={`text-2xl font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : ''}`}>
                          {action.daysRemaining}d
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(action.deadline).toLocaleDateString('pt-BR')}
                        </div>
                        {isUrgent && (
                          <div className="text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                            Urgente
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ações Futuras */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Ações Futuras (após 30 dias)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {timelineData.future.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma ação programada para após 30 dias
            </div>
          ) : (
            <div className="space-y-4">
              {timelineData.future.map((action) => (
                <div
                  key={action.id}
                  className="p-4 border rounded-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className="w-1 h-full rounded-full flex-shrink-0"
                        style={{ backgroundColor: action.sectorColor, minHeight: '60px' }}
                      ></div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-2">{action.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {action.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" style={{
                            backgroundColor: `${action.sectorColor}20`,
                            borderColor: action.sectorColor,
                            color: action.sectorColor
                          }}>
                            {action.sector}
                          </Badge>
                          <Badge className={getStatusColor(action.status)}>
                            {action.status}
                          </Badge>
                          <Badge className={getPriorityColor(action.priority)}>
                            {action.priority}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            Responsável: {action.responsible}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-2xl font-bold">{action.daysRemaining}d</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(action.deadline).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
