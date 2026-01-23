import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActionPlan, ActionStatus, ActionPriority, Sector, Evidence } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Pencil, Trash2, Paperclip, Filter, Eye } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { ActionDetails } from '@/components/ActionDetails'

interface ActionPlansProps {
  actions: ActionPlan[]
  sectors: Sector[]
  onActionAdd: (action: Omit<ActionPlan, 'id' | 'createdAt'>) => void
  onActionEdit: (id: string, action: Partial<ActionPlan>) => void
  onActionDelete: (id: string) => void
}

export function ActionPlans({ actions, sectors, onActionAdd, onActionEdit, onActionDelete }: ActionPlansProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sectorFilter, setSectorFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAction, setEditingAction] = useState<ActionPlan | null>(null)
  const [viewingAction, setViewingAction] = useState<ActionPlan | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    sector: '',
    how: '',
    status: 'Pendente' as ActionStatus,
    priority: 'Média' as ActionPriority,
    responsible: '',
    deadline: '',
    cost: 0,
    indicator: '',
  })

  const filteredActions = useMemo(() => {
    return actions.filter(action => {
      const matchesSearch = action.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        action.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || action.status === statusFilter
      const matchesSector = sectorFilter === 'all' || action.sector === sectorFilter
      const matchesPriority = priorityFilter === 'all' || action.priority === priorityFilter

      return matchesSearch && matchesStatus && matchesSector && matchesPriority
    })
  }, [actions, searchQuery, statusFilter, sectorFilter, priorityFilter])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.sector || !formData.responsible || !formData.deadline) {
      toast.error('Por favor, preencha todos os campos obrigatórios')
      return
    }

    const selectedSector = sectors.find(s => s.name === formData.sector)

    const actionData = {
      ...formData,
      sectorColor: selectedSector?.color || '#10b981',
      evidences: editingAction?.evidences || [],
    }

    if (editingAction) {
      onActionEdit(editingAction.id, actionData)
      toast.success('Ação atualizada com sucesso!')
    } else {
      onActionAdd(actionData)
      toast.success('Nova ação criada com sucesso!')
    }

    resetForm()
    setIsDialogOpen(false)
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      sector: '',
      how: '',
      status: 'Pendente',
      priority: 'Média',
      responsible: '',
      deadline: '',
      cost: 0,
      indicator: '',
    })
    setEditingAction(null)
  }

  const handleView = (action: ActionPlan) => {
    setViewingAction(action)
    setIsDetailsOpen(true)
  }

  const handleEvidencesChange = (actionId: string, evidences: Evidence[]) => {
    onActionEdit(actionId, { evidences })
  }

  const handleEdit = (action: ActionPlan) => {
    setEditingAction(action)
    setFormData({
      title: action.title,
      description: action.description,
      sector: action.sector,
      how: action.how,
      status: action.status,
      priority: action.priority,
      responsible: action.responsible,
      deadline: action.deadline,
      cost: action.cost,
      indicator: action.indicator || '',
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta ação?')) {
      onActionDelete(id)
      toast.success('Ação excluída com sucesso!')
    }
  }

  const getStatusColor = (status: ActionStatus) => {
    switch (status) {
      case 'Pendente': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'Em Andamento': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'Concluído': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      case 'Cancelado': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const getPriorityColor = (priority: ActionPriority) => {
    switch (priority) {
      case 'Baixa': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'Média': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
      case 'Alta': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'Crítica': return 'bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100'
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Planos de Ação - Tabela</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Visualização completa em formato de tabela</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Ação
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingAction ? 'Editar Ação' : 'Nova Ação'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="action-title">Título / Nome da Ação *</Label>
                    <Input
                      id="action-title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ex: Implementar novo sistema"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="action-description">Descrição (Por quê?) *</Label>
                    <Textarea
                      id="action-description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Descreva o motivo e objetivo desta ação"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Setor *</Label>
                      <Select value={formData.sector} onValueChange={(value) => setFormData({ ...formData, sector: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um setor" />
                        </SelectTrigger>
                        <SelectContent>
                          {sectors.map(sector => (
                            <SelectItem key={sector.id} value={sector.name}>
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: sector.color }}
                                ></div>
                                {sector.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Status *</Label>
                      <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as ActionStatus })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pendente">Pendente</SelectItem>
                          <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                          <SelectItem value="Concluído">Concluído</SelectItem>
                          <SelectItem value="Cancelado">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="action-how">Como (Passo a passo) *</Label>
                    <Textarea
                      id="action-how"
                      value={formData.how}
                      onChange={(e) => setFormData({ ...formData, how: e.target.value })}
                      placeholder="Descreva os passos para executar esta ação"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Prioridade *</Label>
                      <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value as ActionPriority })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Baixa">Baixa</SelectItem>
                          <SelectItem value="Média">Média</SelectItem>
                          <SelectItem value="Alta">Alta</SelectItem>
                          <SelectItem value="Crítica">Crítica</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="action-responsible">Responsável *</Label>
                      <Input
                        id="action-responsible"
                        value={formData.responsible}
                        onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                        placeholder="Nome do responsável"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="action-deadline">Prazo *</Label>
                      <Input
                        id="action-deadline"
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="action-cost">Custo</Label>
                      <Input
                        id="action-cost"
                        type="number"
                        value={formData.cost}
                        onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="action-indicator">Indicador (opcional)</Label>
                    <Input
                      id="action-indicator"
                      value={formData.indicator}
                      onChange={(e) => setFormData({ ...formData, indicator: e.target.value })}
                      placeholder="Ex: Taxa de defeitos, % de redução"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => {
                      setIsDialogOpen(false)
                      resetForm()
                    }}>
                      Cancelar
                    </Button>
                    <Button type="submit">
                      {editingAction ? 'Atualizar' : 'Criar'} Ação
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filtros */}
          <div className="mb-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Filter className="h-4 w-4" />
              Filtros
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="Pendente">Pendente</SelectItem>
                  <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                  <SelectItem value="Concluído">Concluído</SelectItem>
                  <SelectItem value="Cancelado">Cancelado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sectorFilter} onValueChange={setSectorFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todos os Setores" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Setores</SelectItem>
                  {sectors.map(sector => (
                    <SelectItem key={sector.id} value={sector.name}>
                      {sector.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as Prioridades" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Prioridades</SelectItem>
                  <SelectItem value="Baixa">Baixa</SelectItem>
                  <SelectItem value="Média">Média</SelectItem>
                  <SelectItem value="Alta">Alta</SelectItem>
                  <SelectItem value="Crítica">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="text-sm text-muted-foreground mb-4">
            Mostrando {filteredActions.length} de {actions.length} ações
          </div>

          {/* Tabela */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">Título</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Setor</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Prioridade</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Responsável</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Prazo</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Evidências</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredActions.map((action) => (
                    <tr key={action.id} className="hover:bg-muted/30">
                      <td className="px-4 py-4">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-1 h-16 rounded-full flex-shrink-0"
                            style={{ backgroundColor: action.sectorColor }}
                          ></div>
                          <div>
                            <div className="font-medium">{action.title}</div>
                            <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {action.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant="outline" style={{ backgroundColor: `${action.sectorColor}20`, borderColor: action.sectorColor, color: action.sectorColor }}>
                          {action.sector}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={getStatusColor(action.status)}>
                          {action.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={getPriorityColor(action.priority)}>
                          {action.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-sm">{action.responsible}</td>
                      <td className="px-4 py-4 text-sm">
                        {new Date(action.deadline).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1 text-sm">
                          <Paperclip className="h-4 w-4" />
                          {action.evidences?.length || 0}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleView(action)}
                            title="Ver detalhes"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(action)}
                            title="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(action.id)}
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredActions.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              Nenhuma ação encontrada com os filtros aplicados
            </div>
          )}

          <div className="mt-4 text-xs text-muted-foreground text-center">
            Todos os dados são armazenados localmente no seu navegador
          </div>
        </CardContent>
      </Card>

      <ActionDetails
        action={viewingAction}
        isOpen={isDetailsOpen}
        onClose={() => {
          setIsDetailsOpen(false)
          setViewingAction(null)
        }}
        onEvidencesChange={handleEvidencesChange}
      />
    </div>
  )
}
