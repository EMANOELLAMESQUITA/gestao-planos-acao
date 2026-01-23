import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActionPlan, Sector } from '@/types'
import { Button } from '@/components/ui/button'
import { FileDown, FileSpreadsheet } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { generatePDFReport } from '@/lib/pdfGenerator'

interface ReportsProps {
  actions: ActionPlan[]
  sectors: Sector[]
}

export function Reports({ actions, sectors }: ReportsProps) {
  const [sectorFilter, setSectorFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')

  const [sections, setSections] = useState({
    overview: true,
    charts: true,
    actions: true,
    evidences: true,
  })

  const handleExportExcel = () => {
    toast.success('Exportando para Excel...', {
      description: 'O relatório será baixado em breve'
    })
    // Aqui você implementaria a exportação real usando uma biblioteca como xlsx
  }

  const handleExportPDF = async () => {
    try {
      toast.info('Gerando PDF...', {
        description: 'Por favor, aguarde'
      })

      await generatePDFReport(actions, sectors, {
        includeOverview: sections.overview,
        includeCharts: sections.charts,
        includeActions: sections.actions,
        includeEvidences: sections.evidences,
        sectorFilter,
        statusFilter,
        priorityFilter,
      })

      toast.success('PDF gerado com sucesso!', {
        description: 'O arquivo foi baixado'
      })
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      toast.error('Erro ao gerar PDF', {
        description: 'Tente novamente'
      })
    }
  }

  const filteredActions = actions.filter(action => {
    const matchesSector = sectorFilter === 'all' || action.sector === sectorFilter
    const matchesStatus = statusFilter === 'all' || action.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || action.priority === priorityFilter
    return matchesSector && matchesStatus && matchesPriority
  })

  const totalActions = filteredActions.length
  const completed = filteredActions.filter(a => a.status === 'Concluído').length
  const inProgress = filteredActions.filter(a => a.status === 'Em Andamento').length
  const pending = filteredActions.filter(a => a.status === 'Pendente').length
  const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Relatórios</h2>
        <p className="text-muted-foreground">Configure e exporte relatórios personalizados</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configurações */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Configurações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Seções */}
            <div>
              <h3 className="font-semibold mb-3">Seções do Relatório</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="overview"
                    checked={sections.overview}
                    onCheckedChange={(checked) =>
                      setSections({ ...sections, overview: checked as boolean })
                    }
                  />
                  <Label htmlFor="overview" className="cursor-pointer">
                    Visão Geral
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="charts"
                    checked={sections.charts}
                    onCheckedChange={(checked) =>
                      setSections({ ...sections, charts: checked as boolean })
                    }
                  />
                  <Label htmlFor="charts" className="cursor-pointer">
                    Gráficos
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="actions"
                    checked={sections.actions}
                    onCheckedChange={(checked) =>
                      setSections({ ...sections, actions: checked as boolean })
                    }
                  />
                  <Label htmlFor="actions" className="cursor-pointer">
                    Planos de Ação
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="evidences"
                    checked={sections.evidences}
                    onCheckedChange={(checked) =>
                      setSections({ ...sections, evidences: checked as boolean })
                    }
                  />
                  <Label htmlFor="evidences" className="cursor-pointer">
                    Evidências
                  </Label>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div>
              <h3 className="font-semibold mb-3">Filtros</h3>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm mb-1.5 block">Setor</Label>
                  <Select value={sectorFilter} onValueChange={setSectorFilter}>
                    <SelectTrigger>
                      <SelectValue />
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
                </div>
                <div>
                  <Label className="text-sm mb-1.5 block">Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos os Status</SelectItem>
                      <SelectItem value="Pendente">Pendente</SelectItem>
                      <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                      <SelectItem value="Concluído">Concluído</SelectItem>
                      <SelectItem value="Cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm mb-1.5 block">Prioridade</Label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      <SelectItem value="Baixa">Baixa</SelectItem>
                      <SelectItem value="Média">Média</SelectItem>
                      <SelectItem value="Alta">Alta</SelectItem>
                      <SelectItem value="Crítica">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Botões de Exportação */}
            <div>
              <h3 className="font-semibold mb-3">Exportar</h3>
              <div className="space-y-2">
                <Button className="w-full" onClick={handleExportExcel}>
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Exportar Excel
                </Button>
                <Button className="w-full" variant="outline" onClick={handleExportPDF}>
                  <FileDown className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Preview do Relatório</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 p-6 bg-muted/30 rounded-lg border border-dashed min-h-[600px]">
              {/* Visão Geral */}
              {sections.overview && (
                <div>
                  <h3 className="text-xl font-bold mb-4">Visão Geral</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-background rounded-lg border">
                      <div className="text-sm text-muted-foreground">Total de Ações</div>
                      <div className="text-2xl font-bold mt-1">{totalActions}</div>
                    </div>
                    <div className="p-4 bg-background rounded-lg border">
                      <div className="text-sm text-muted-foreground">Taxa de Conclusão</div>
                      <div className="text-2xl font-bold mt-1">{completionRate}%</div>
                    </div>
                    <div className="p-4 bg-background rounded-lg border">
                      <div className="text-sm text-muted-foreground">Em Andamento</div>
                      <div className="text-2xl font-bold mt-1">{inProgress}</div>
                    </div>
                    <div className="p-4 bg-background rounded-lg border">
                      <div className="text-sm text-muted-foreground">Pendentes</div>
                      <div className="text-2xl font-bold mt-1">{pending}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Gráficos */}
              {sections.charts && (
                <div>
                  <h3 className="text-xl font-bold mb-4">Gráficos</h3>
                  <div className="p-8 bg-background rounded-lg border flex items-center justify-center text-muted-foreground">
                    Gráficos serão incluídos no relatório exportado
                  </div>
                </div>
              )}

              {/* Planos de Ação */}
              {sections.actions && (
                <div>
                  <h3 className="text-xl font-bold mb-4">Planos de Ação ({filteredActions.length})</h3>
                  <div className="space-y-3">
                    {filteredActions.slice(0, 3).map(action => (
                      <div key={action.id} className="p-4 bg-background rounded-lg border">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-1 h-16 rounded-full flex-shrink-0"
                            style={{ backgroundColor: action.sectorColor }}
                          ></div>
                          <div className="flex-1">
                            <h4 className="font-semibold">{action.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{action.sector}</p>
                            <div className="flex gap-2 mt-2">
                              <span className="text-xs px-2 py-1 rounded bg-muted">{action.status}</span>
                              <span className="text-xs px-2 py-1 rounded bg-muted">{action.priority}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    {filteredActions.length > 3 && (
                      <div className="text-sm text-muted-foreground text-center">
                        + {filteredActions.length - 3} ações adicionais
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Evidências */}
              {sections.evidences && (
                <div>
                  <h3 className="text-xl font-bold mb-4">Evidências</h3>
                  <div className="p-8 bg-background rounded-lg border flex items-center justify-center text-muted-foreground">
                    Evidências anexadas serão incluídas no relatório
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
