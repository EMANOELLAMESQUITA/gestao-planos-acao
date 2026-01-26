import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActionPlan, Sector } from '@/types'
import { BarChart3, PieChart as PieChartIcon, FileText, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface AnalyticsProps {
  actions: ActionPlan[]
  sectors: Sector[]
  onSectorUpdate: (id: string, updates: Partial<Sector>) => void
}

export function Analytics({ actions, sectors, onSectorUpdate }: AnalyticsProps) {
  const [selectedSector, setSelectedSector] = useState<string>('all')
  const [statusChartType, setStatusChartType] = useState<'pie' | 'bar'>('pie')
  const [priorityChartType, setPriorityChartType] = useState<'bar' | 'pie'>('bar')
  const [analysisDialogOpen, setAnalysisDialogOpen] = useState(false)
  const [currentAnalysis, setCurrentAnalysis] = useState('')
  const [editingSectorId, setEditingSectorId] = useState<string>('')

  const filteredActions = useMemo(() => {
    if (selectedSector === 'all') return actions
    return actions.filter(a => a.sector === selectedSector)
  }, [actions, selectedSector])

  const statusData = useMemo(() => {
    const counts = {
      Pendente: filteredActions.filter(a => a.status === 'Pendente').length,
      'Em Andamento': filteredActions.filter(a => a.status === 'Em Andamento').length,
      Concluído: filteredActions.filter(a => a.status === 'Concluído').length,
      Cancelado: filteredActions.filter(a => a.status === 'Cancelado').length,
    }
    return [
      { name: 'Pendente', value: counts.Pendente, color: '#eab308' },
      { name: 'Em Andamento', value: counts['Em Andamento'], color: '#3b82f6' },
      { name: 'Concluído', value: counts.Concluído, color: '#10b981' },
      { name: 'Cancelado', value: counts.Cancelado, color: '#6b7280' },
    ].filter(item => item.value > 0)
  }, [filteredActions])

  const priorityData = useMemo(() => {
    const counts = {
      Baixa: filteredActions.filter(a => a.priority === 'Baixa').length,
      Média: filteredActions.filter(a => a.priority === 'Média').length,
      Alta: filteredActions.filter(a => a.priority === 'Alta').length,
      Crítica: filteredActions.filter(a => a.priority === 'Crítica').length,
    }
    return [
      { name: 'Baixa', value: counts.Baixa, color: '#3b82f6' },
      { name: 'Média', value: counts.Média, color: '#f59e0b' },
      { name: 'Alta', value: counts.Alta, color: '#ef4444' },
      { name: 'Crítica', value: counts.Crítica, color: '#dc2626' },
    ].filter(item => item.value > 0)
  }, [filteredActions])

  const sectorData = useMemo(() => {
    const sectorCounts: { [key: string]: number } = {}
    filteredActions.forEach(action => {
      sectorCounts[action.sector] = (sectorCounts[action.sector] || 0) + 1
    })
    return Object.entries(sectorCounts).map(([name, value]) => ({
      name,
      value,
      color: filteredActions.find(a => a.sector === name)?.sectorColor || '#10b981',
    }))
  }, [filteredActions])

  const handleOpenAnalysis = (sectorName: string) => {
    const sector = sectors.find(s => s.name === sectorName)
    if (sector) {
      setEditingSectorId(sector.id)
      setCurrentAnalysis(sector.analysis || '')
      setAnalysisDialogOpen(true)
    }
  }

  const handleSaveAnalysis = () => {
    if (editingSectorId) {
      onSectorUpdate(editingSectorId, { analysis: currentAnalysis })
      toast.success('Análise crítica salva com sucesso!')
      setAnalysisDialogOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Gráficos e Análises</h2>
        <p className="text-muted-foreground">Visualizações detalhadas dos seus planos de ação</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição por Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Distribuição por Status
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={statusChartType === 'pie' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusChartType('pie')}
                >
                  <PieChartIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant={statusChartType === 'bar' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusChartType('bar')}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Select value={selectedSector} onValueChange={setSelectedSector}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um setor" />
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
          </CardHeader>
          <CardContent>
            {statusChartType === 'pie' ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="grid grid-cols-2 gap-3 mt-4">
              {statusData.map(item => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Distribuição por Prioridade */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Distribuição por Prioridade
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={priorityChartType === 'pie' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPriorityChartType('pie')}
                >
                  <PieChartIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant={priorityChartType === 'bar' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPriorityChartType('bar')}
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {priorityChartType === 'bar' ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ações por Setor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Ações por Setor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sectorData} layout="vertical">
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {sectorData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Lista de setores com botão de análise */}
          <div className="mt-6 space-y-2">
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Análise Crítica por Setor
            </h4>
            {sectorData.map((sector) => {
              const sectorObj = sectors.find(s => s.name === sector.name)
              const hasAnalysis = sectorObj?.analysis && sectorObj.analysis.trim().length > 0

              return (
                <div
                  key={sector.name}
                  className="flex items-center justify-between p-3 rounded-lg border bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: sector.color }}
                    />
                    <span className="font-medium">{sector.name}</span>
                    {hasAnalysis && (
                      <span className="text-xs text-muted-foreground">
                        (análise cadastrada)
                      </span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenAnalysis(sector.name)}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {hasAnalysis ? 'Editar Análise' : 'Adicionar Análise'}
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Dialog de Análise Crítica */}
      <Dialog open={analysisDialogOpen} onOpenChange={setAnalysisDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Análise Crítica do Setor
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Descreva a análise crítica deste setor. Este texto será incluído no relatório PDF.
            </p>
            <Textarea
              placeholder="Digite aqui a análise crítica do setor..."
              value={currentAnalysis}
              onChange={(e) => setCurrentAnalysis(e.target.value)}
              rows={10}
              className="resize-none"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setAnalysisDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button onClick={handleSaveAnalysis}>
                <Save className="h-4 w-4 mr-2" />
                Salvar Análise
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
