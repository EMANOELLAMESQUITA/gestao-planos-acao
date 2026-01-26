import * as XLSX from 'xlsx'
import type { ActionPlan, Sector } from '@/types'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ExcelGeneratorOptions {
  includeOverview: boolean
  includeCharts: boolean
  includeActions: boolean
  includeEvidences: boolean
  sectorFilter: string
  statusFilter: string
  priorityFilter: string
}

export async function generateExcelReport(
  actions: ActionPlan[],
  sectors: Sector[],
  options: ExcelGeneratorOptions
) {
  // Filtrar ações conforme critérios
  const filteredActions = actions.filter(action => {
    const matchesSector = options.sectorFilter === 'all' || action.sector === options.sectorFilter
    const matchesStatus = options.statusFilter === 'all' || action.status === options.statusFilter
    const matchesPriority = options.priorityFilter === 'all' || action.priority === options.priorityFilter
    return matchesSector && matchesStatus && matchesPriority
  })

  // Criar workbook
  const wb = XLSX.utils.book_new()

  // 1. ABA: CAPA
  const capaData = [
    ['RELATÓRIO DE PLANOS DE AÇÃO'],
    [''],
    ['Sistema de Gestão de Planos de Ação'],
    [''],
    [`Data de Geração: ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}`],
    [''],
    [`Total de Ações: ${filteredActions.length}`],
    [`Filtros Aplicados:`],
    [`- Setor: ${options.sectorFilter === 'all' ? 'Todos' : options.sectorFilter}`],
    [`- Status: ${options.statusFilter === 'all' ? 'Todos' : options.statusFilter}`],
    [`- Prioridade: ${options.priorityFilter === 'all' ? 'Todas' : options.priorityFilter}`],
  ]
  const wsCapa = XLSX.utils.aoa_to_sheet(capaData)
  // Estilizar capa (merge de células para título)
  wsCapa['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }]
  XLSX.utils.book_append_sheet(wb, wsCapa, 'Capa')

  // 2. ABA: VISÃO GERAL (se incluído)
  if (options.includeOverview) {
    const totalActions = filteredActions.length
    const completed = filteredActions.filter(a => a.status === 'Concluído').length
    const inProgress = filteredActions.filter(a => a.status === 'Em Andamento').length
    const pending = filteredActions.filter(a => a.status === 'Pendente').length
    const cancelled = filteredActions.filter(a => a.status === 'Cancelado').length
    const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

    const today = new Date()
    const delayed = filteredActions.filter(a => {
      if (a.status === 'Concluído' || a.status === 'Cancelado') return false
      const deadline = new Date(a.deadline)
      return deadline < today
    }).length

    const highPriority = filteredActions.filter(a => a.priority === 'Alta' || a.priority === 'Crítica').length

    const overviewData = [
      ['VISÃO GERAL - RESUMO EXECUTIVO'],
      [''],
      ['Métrica', 'Valor'],
      ['Total de Ações', totalActions],
      ['Taxa de Conclusão (%)', `${completionRate}%`],
      ['Concluídas', completed],
      ['Em Andamento', inProgress],
      ['Pendentes', pending],
      ['Canceladas', cancelled],
      ['Atrasadas', delayed],
      ['Alta Prioridade', highPriority],
      ['Total de Setores', sectors.length],
    ]
    const wsOverview = XLSX.utils.aoa_to_sheet(overviewData)
    wsOverview['!cols'] = [{ wch: 30 }, { wch: 15 }]
    XLSX.utils.book_append_sheet(wb, wsOverview, 'Visão Geral')
  }

  // 3. ABA: DISTRIBUIÇÃO POR STATUS (se gráficos incluídos)
  if (options.includeCharts) {
    const statusCounts: Record<string, number> = {}
    filteredActions.forEach(action => {
      statusCounts[action.status] = (statusCounts[action.status] || 0) + 1
    })

    const statusData = [
      ['DISTRIBUIÇÃO POR STATUS'],
      [''],
      ['Status', 'Quantidade', 'Percentual (%)'],
    ]

    Object.entries(statusCounts).forEach(([status, count]) => {
      const percentage = ((count / filteredActions.length) * 100).toFixed(1)
      statusData.push([status, count.toString(), `${percentage}%`])
    })

    const wsStatus = XLSX.utils.aoa_to_sheet(statusData)
    wsStatus['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 15 }]
    XLSX.utils.book_append_sheet(wb, wsStatus, 'Status')
  }

  // 4. ABA: DISTRIBUIÇÃO POR PRIORIDADE (se gráficos incluídos)
  if (options.includeCharts) {
    const priorityCounts: Record<string, number> = {}
    filteredActions.forEach(action => {
      priorityCounts[action.priority] = (priorityCounts[action.priority] || 0) + 1
    })

    const priorityData = [
      ['DISTRIBUIÇÃO POR PRIORIDADE'],
      [''],
      ['Prioridade', 'Quantidade', 'Percentual (%)'],
    ]

    // Ordem lógica: Crítica > Alta > Média > Baixa
    const priorityOrder = ['Crítica', 'Alta', 'Média', 'Baixa']
    priorityOrder.forEach(priority => {
      const count = priorityCounts[priority] || 0
      if (count > 0) {
        const percentage = ((count / filteredActions.length) * 100).toFixed(1)
        priorityData.push([priority, count.toString(), `${percentage}%`])
      }
    })

    const wsPriority = XLSX.utils.aoa_to_sheet(priorityData)
    wsPriority['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 15 }]
    XLSX.utils.book_append_sheet(wb, wsPriority, 'Prioridade')
  }

  // 5. ABA: DISTRIBUIÇÃO POR SETOR (se gráficos incluídos)
  if (options.includeCharts) {
    const sectorCounts: Record<string, number> = {}
    filteredActions.forEach(action => {
      sectorCounts[action.sector] = (sectorCounts[action.sector] || 0) + 1
    })

    const sectorData = [
      ['DISTRIBUIÇÃO POR SETOR'],
      [''],
      ['Setor', 'Quantidade', 'Percentual (%)'],
    ]

    Object.entries(sectorCounts)
      .sort((a, b) => b[1] - a[1]) // Ordenar por quantidade (maior para menor)
      .forEach(([sector, count]) => {
        const percentage = ((count / filteredActions.length) * 100).toFixed(1)
        sectorData.push([sector, count.toString(), `${percentage}%`])
      })

    const wsSector = XLSX.utils.aoa_to_sheet(sectorData)
    wsSector['!cols'] = [{ wch: 25 }, { wch: 12 }, { wch: 15 }]
    XLSX.utils.book_append_sheet(wb, wsSector, 'Setores')
  }

  // 6. ABA: TIMELINE - PRÓXIMAS ENTREGAS
  const today = new Date()
  const sortedActions = [...filteredActions]
    .filter(a => a.status !== 'Concluído' && a.status !== 'Cancelado')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 20) // Top 20 mais urgentes

  const timelineData = [
    ['TIMELINE - PRÓXIMAS ENTREGAS (TOP 20)'],
    [''],
    ['#', 'Título', 'Setor', 'Responsável', 'Prazo', 'Status', 'Urgência'],
  ]

  sortedActions.forEach((action, idx) => {
    const deadline = new Date(action.deadline)
    const daysUntil = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    let urgency = 'No prazo'
    if (daysUntil < 0) urgency = 'ATRASADO'
    else if (daysUntil <= 7) urgency = 'Urgente (≤7 dias)'

    timelineData.push([
      (idx + 1).toString(),
      action.title,
      action.sector,
      action.responsible,
      format(deadline, 'dd/MM/yyyy'),
      action.status,
      urgency,
    ])
  })

  const wsTimeline = XLSX.utils.aoa_to_sheet(timelineData)
  wsTimeline['!cols'] = [
    { wch: 4 },
    { wch: 40 },
    { wch: 20 },
    { wch: 20 },
    { wch: 12 },
    { wch: 15 },
    { wch: 20 },
  ]
  XLSX.utils.book_append_sheet(wb, wsTimeline, 'Timeline')

  // 7. ABA: PLANO DE AÇÃO GERAL (CONSOLIDADO)
  if (options.includeActions) {
    const generalData = [
      ['PLANO DE AÇÃO GERAL - CONSOLIDADO'],
      [''],
      ['#', 'Título', 'Setor', 'Responsável', 'Prazo', 'Status', 'Prioridade'],
    ]

    filteredActions.forEach((action, idx) => {
      generalData.push([
        (idx + 1).toString(),
        action.title,
        action.sector,
        action.responsible,
        format(new Date(action.deadline), 'dd/MM/yyyy'),
        action.status,
        action.priority,
      ])
    })

    const wsGeneral = XLSX.utils.aoa_to_sheet(generalData)
    wsGeneral['!cols'] = [
      { wch: 4 },
      { wch: 40 },
      { wch: 20 },
      { wch: 20 },
      { wch: 12 },
      { wch: 15 },
      { wch: 12 },
    ]
    XLSX.utils.book_append_sheet(wb, wsGeneral, 'Plano Geral')
  }

  // 8. ABAS: PLANO DETALHADO (5W2H) - Uma aba por ação
  if (options.includeActions) {
    filteredActions.forEach((action, idx) => {
      const detailData = [
        [`PLANO DE AÇÃO ${idx + 1} DE ${filteredActions.length}`],
        [''],
        ['TÍTULO', action.title],
        ['SETOR', action.sector],
        ['STATUS', action.status],
        ['PRIORIDADE', action.priority],
        [''],
        ['METODOLOGIA 5W2H'],
        [''],
        ['POR QUÊ? (WHY)', action.description],
        [''],
        ['COMO? (HOW)', action.how],
        [''],
        ['QUEM? (WHO)', action.responsible],
        ['QUANDO? (WHEN)', format(new Date(action.deadline), 'dd/MM/yyyy')],
        ['QUANTO? (HOW MUCH)', action.cost ? `R$ ${action.cost.toFixed(2)}` : 'Não especificado'],
        ['INDICADOR (HOW MEASURED)', action.indicator || 'Não especificado'],
      ]

      // Adicionar evidências se incluídas
      if (options.includeEvidences && action.evidences && action.evidences.length > 0) {
        detailData.push([''])
        detailData.push(['EVIDÊNCIAS'])
        detailData.push([''])

        action.evidences.forEach((evidence, eIdx) => {
          detailData.push([`Evidência ${eIdx + 1}`])
          detailData.push(['Nome', evidence.name])
          detailData.push(['Descrição', evidence.description || '-'])
          detailData.push(['URL', evidence.url || '-'])
          detailData.push([''])
        })
      }

      const wsDetail = XLSX.utils.aoa_to_sheet(detailData)
      wsDetail['!cols'] = [{ wch: 25 }, { wch: 60 }]

      // Limitar nome da aba a 31 caracteres (limite do Excel)
      const sheetName = `${idx + 1}. ${action.title.substring(0, 25)}`.substring(0, 31)
      XLSX.utils.book_append_sheet(wb, wsDetail, sheetName)
    })
  }

  // Gerar e baixar arquivo
  const fileName = `Relatorio_Planos_de_Acao_${format(new Date(), 'yyyy-MM-dd_HHmm')}.xlsx`
  XLSX.writeFile(wb, fileName)
}
