export type ActionStatus = 'Pendente' | 'Em Andamento' | 'Concluído' | 'Cancelado'
export type ActionPriority = 'Baixa' | 'Média' | 'Alta' | 'Crítica'
export type EvidenceType = 'document' | 'image' | 'link'

export interface Evidence {
  id: string
  type: EvidenceType
  name: string
  description: string
  url?: string
  file?: File
  fileData?: string // Base64 para armazenamento
  createdAt: string
}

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
  evidences: Evidence[]
  createdAt: string
}

export interface Sector {
  id: string
  name: string
  color: string
  description?: string
  analysis?: string // Análise crítica do setor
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
