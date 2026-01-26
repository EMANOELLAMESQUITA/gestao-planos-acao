import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActionPlan, Sector } from '@/types'
import { Button } from '@/components/ui/button'
import { FileDown, FileSpreadsheet, Info } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { generatePDFReport } from '@/lib/pdfGenerator'
import { generateExcelReport } from '@/lib/excelGenerator'
import { Alert, AlertDescription } from '@/components/ui/alert'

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

  const handleExportExcel = async () => {
    try {
      toast.info('Gerando planilha Excel...', {
        description: 'Por favor, aguarde'
      })

      await generateExcelReport(actions, sectors, {
        includeOverview: sections.overview,
        includeCharts: sections.charts,
        includeActions: sections.actions,
        includeEvidences: sections.evidences,
        sectorFilter,
        statusFilter,
        priorityFilter,
      })

      toast.success('Excel gerado com sucesso!', {
        description: 'O arquivo foi baixado'
      })
    } catch (error) {
      console.error('Erro ao gerar Excel:', error)
      toast.error('Erro ao gerar Excel', {
        description: 'Tente novamente'
      })
    }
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

      <Alert className="border-primary/30 bg-primary/5">
        <Info className="h-4 w-4 text-primary" />
        <AlertDescription>
          <strong className="text-primary">Relatório Completo em PDF:</strong> Inclui capa profissional, sumário executivo, visão geral com 8 métricas coloridas, <strong>gráficos de pizza circulares com percentuais</strong>, timeline de entregas, <strong>tabela geral consolidada dos planos de ação</strong> (com status e prioridade coloridos), e <strong>detalhamento individual completo</strong> de cada ação com metodologia 5W2H, evidências em boxes destacados, rodapé e numeração de páginas.
        </AlertDescription>
      </Alert>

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
              {/* Sumário Executivo - sempre visível */}
              <div className="p-4 bg-primary/10 rounded-lg border-2 border-primary/30">
                <h3 className="text-lg font-bold text-primary mb-2">📄 Sumário Executivo</h3>
                <p className="text-sm text-muted-foreground">
                  Introdução com contexto geral, taxa de conclusão atual e estrutura do relatório
                </p>
              </div>

              {/* Visão Geral */}
              {sections.overview && (
                <div>
                  <h3 className="text-xl font-bold mb-4">1. Visão Geral</h3>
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
                  <p className="text-xs text-muted-foreground mt-3 italic">
                    + Métricas de ações atrasadas, alta prioridade e canceladas
                  </p>
                </div>
              )}

              {/* Gráficos */}
              {sections.charts && (
                <div>
                  <h3 className="text-xl font-bold mb-4">2. Análise por Gráficos</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-background rounded-lg border">
                      <p className="font-semibold text-sm mb-3">2.1 Distribuição por Status</p>
                      <div className="flex items-center justify-center">
                        <div className="relative w-32 h-32">
                          <div className="absolute inset-0 rounded-full border-8 border-yellow-500" style={{ clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%)' }}></div>
                          <div className="absolute inset-0 rounded-full border-8 border-blue-500" style={{ clipPath: 'polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%)' }}></div>
                          <div className="absolute inset-0 rounded-full border-8 border-green-500" style={{ clipPath: 'polygon(50% 50%, 0% 100%, 0% 0%, 50% 0%)' }}></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold">📊</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Gráfico de pizza circular com percentuais em cada fatia
                      </p>
                    </div>
                    <div className="p-4 bg-background rounded-lg border">
                      <p className="font-semibold text-sm mb-3">2.2 Distribuição por Prioridade</p>
                      <div className="flex items-center justify-center">
                        <div className="relative w-32 h-32">
                          <div className="absolute inset-0 rounded-full border-8 border-blue-500" style={{ clipPath: 'polygon(50% 50%, 50% 0%, 100% 50%)' }}></div>
                          <div className="absolute inset-0 rounded-full border-8 border-orange-500" style={{ clipPath: 'polygon(50% 50%, 100% 50%, 50% 100%)' }}></div>
                          <div className="absolute inset-0 rounded-full border-8 border-red-600" style={{ clipPath: 'polygon(50% 50%, 0% 50%, 50% 0%)' }}></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-bold">📊</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Gráfico de pizza circular com percentuais em cada fatia
                      </p>
                    </div>
                    <div className="p-4 bg-background rounded-lg border">
                      <p className="font-semibold text-sm mb-3">2.3 Ações por Setor</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center justify-center">
                          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                            <span className="text-xs font-bold text-white">📊</span>
                          </div>
                        </div>
                        <div className="flex flex-col justify-center text-xs">
                          <div className="font-semibold mb-1">Tabela com:</div>
                          <div className="text-muted-foreground">• Nome do setor</div>
                          <div className="text-muted-foreground">• Quantidade</div>
                          <div className="text-muted-foreground">• Percentual (%)</div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Layout lado a lado: pizza + tabela detalhada
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h3 className="text-xl font-bold mb-4">3. Timeline - Próximas Entregas</h3>
                <div className="p-6 bg-background rounded-lg border">
                  <p className="text-sm text-muted-foreground mb-3">
                    Top 10 ações mais urgentes com prazos e indicadores visuais de atraso
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                      <span className="text-xs">No prazo</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-orange-500"></div>
                      <span className="text-xs">Urgente (≤7 dias)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-600"></div>
                      <span className="text-xs">Atrasado</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Planos de Ação */}
              {sections.actions && (
                <div>
                  <h3 className="text-xl font-bold mb-4">4. Planos de Ação ({filteredActions.length})</h3>
                  <div className="space-y-4">
                    {/* 4.1 Plano Geral */}
                    <div className="p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                      <p className="text-sm font-bold text-primary mb-2">4.1 Plano de Ação Geral</p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Tabela consolidada com visão geral de todos os planos de ação
                      </p>
                      <div className="bg-background rounded border p-3">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-1">#</th>
                              <th className="text-left p-1">Título</th>
                              <th className="text-left p-1">Setor</th>
                              <th className="text-left p-1">Status</th>
                              <th className="text-left p-1">Prioridade</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredActions.slice(0, 3).map((action, idx) => (
                              <tr key={action.id} className="border-b">
                                <td className="p-1">{idx + 1}</td>
                                <td className="p-1 truncate max-w-[120px]">{action.title}</td>
                                <td className="p-1">{action.sector}</td>
                                <td className="p-1">
                                  <span className="text-xs px-1 py-0.5 rounded bg-muted">{action.status}</span>
                                </td>
                                <td className="p-1">
                                  <span className="text-xs px-1 py-0.5 rounded bg-muted">{action.priority}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {filteredActions.length > 3 && (
                          <p className="text-xs text-muted-foreground text-center mt-2">
                            + {filteredActions.length - 3} ações na tabela completa do PDF
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 italic">
                        Colunas: # | Título | Setor | Responsável | Prazo | Status | Prioridade (coloridos)
                      </p>
                    </div>

                    {/* 4.2 Plano Detalhado */}
                    <div className="p-4 bg-background rounded-lg border">
                      <p className="text-sm font-bold text-primary mb-2">4.2 Plano de Ação Detalhado</p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Cada ação em página individual com metodologia 5W2H completa
                      </p>
                      <ul className="space-y-1 text-xs text-muted-foreground">
                        <li>• Cabeçalho verde: "Plano de Ação X de Y" + Título</li>
                        <li>• 3 badges coloridos: Setor | Status | Prioridade</li>
                        <li>• <strong className="text-primary">POR QUÊ?</strong> - Descrição com fundo destacado</li>
                        <li>• <strong className="text-primary">COMO?</strong> - Plano de execução com fundo destacado</li>
                        <li>• Tabela: Responsável, Prazo, Custo e Indicador</li>
                        {sections.evidences && (
                          <li>• <strong className="text-primary">EVIDÊNCIAS</strong> - Boxes individuais com nome, descrição e URL</li>
                        )}
                      </ul>
                    </div>

                    {/* Preview de ações */}
                    <div className="p-3 bg-muted/30 rounded border">
                      <p className="text-xs font-semibold mb-2">Preview das ações:</p>
                      <div className="space-y-2">
                        {filteredActions.slice(0, 2).map((action, idx) => (
                          <div key={action.id} className="p-2 bg-background rounded border text-xs">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-1 h-12 rounded-full"
                                style={{ backgroundColor: action.sectorColor }}
                              ></div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold truncate">
                                  {idx + 1}. {action.title}
                                </p>
                                <p className="text-muted-foreground text-xs">{action.sector}</p>
                                <div className="flex gap-1 mt-1">
                                  <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{action.status}</span>
                                  <span className="text-xs px-1.5 py-0.5 rounded bg-muted">{action.priority}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {filteredActions.length > 2 && (
                        <p className="text-xs text-muted-foreground text-center mt-2">
                          + {filteredActions.length - 2} ações detalhadas no PDF
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Rodapé do preview */}
              <div className="p-4 bg-primary/5 rounded-lg border-2 border-primary/20">
                <p className="text-xs text-center font-semibold text-primary mb-1">
                  ✨ Melhorias Visuais no PDF
                </p>
                <p className="text-xs text-center text-muted-foreground">
                  • Gráficos de pizza circulares com percentuais em cada fatia<br/>
                  • Layout lado a lado para setor (pizza + tabela com %)<br/>
                  • Capa profissional verde com data e hora<br/>
                  • Rodapé em todas as páginas com numeração<br/>
                  • Destaques visuais nas evidências e seções importantes
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
