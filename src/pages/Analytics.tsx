import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ActionPlan } from '@/types'
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts'

interface AnalyticsProps {
  actions: ActionPlan[]
  sectors: string[]
}

export function Analytics({ actions, sectors }: AnalyticsProps) {
  const [selectedSector, setSelectedSector] = useState<string>('all')
  const [statusChartType, setStatusChartType] = useState<'pie' | 'bar'>('pie')
  const [priorityChartType, setPriorityChartType] = useState<'bar' | 'pie'>('bar')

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

  const total = filteredActions.length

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
                  <SelectItem key={sector} value={sector}>
                    {sector}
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
        </CardContent>
      </Card>
    </div>
  )
}
