export type ActionStatus = 'Pendente' | 'Em Andamento' | 'Concluído' | 'Cancelado'
export type ActionPriority = 'Baixa' | 'Média' | 'Alta' | 'Crítica'

export interface ActionPlan {
  id: string
  title: string
  description: string
  sector: string
  sectorColor: string
  how: string
  status: ActionStatus
  priority: ActionPriority
  responsible: string
  deadline: string
  cost: number
  indicator?: string
  evidences: number
  createdAt: string
}

export interface Sector {
  id: string
  name: string
  color: string
  description?: string
}

export interface DashboardMetrics {
  totalActions: number
  inProgress: number
  completionRate: number
  delayed: number
  highPriority: number
  responsibles: number
  nextDelivery: number
}
