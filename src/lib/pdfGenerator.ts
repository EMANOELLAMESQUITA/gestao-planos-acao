import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { ActionPlan, Sector } from '@/types'

interface ReportOptions {
  includeOverview: boolean
  includeCharts: boolean
  includeActions: boolean
  includeEvidences: boolean
  sectorFilter?: string
  statusFilter?: string
  priorityFilter?: string
}

// Função auxiliar para desenhar gráfico de pizza (comentada - não utilizada no momento)
/* function drawPieChart(
  doc: jsPDF,
  x: number,
  y: number,
  radius: number,
  data: { label: string; value: number; color: string }[]
) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = -Math.PI / 2 // Começar no topo

  data.forEach((item) => {
    const sliceAngle = (item.value / total) * 2 * Math.PI

    // Desenhar fatia
    doc.setFillColor(item.color)
    doc.circle(x, y, radius, 'F')

    // Criar path para a fatia
    const startAngle = currentAngle
    const endAngle = currentAngle + sliceAngle

    // Desenhar a fatia usando linhas
    doc.setFillColor(item.color)
    const points: [number, number][] = [[x, y]]

    for (let angle = startAngle; angle <= endAngle; angle += 0.1) {
      points.push([
        x + radius * Math.cos(angle),
        y + radius * Math.sin(angle)
      ])
    }
    points.push([x, y])

    // Desenhar polígono
    doc.setFillColor(item.color)
    if (points.length > 2) {
      doc.triangle(points[0][0], points[0][1], points[1][0], points[1][1], points[2][0], points[2][1], 'F')
    }

    currentAngle += sliceAngle
  })
} */

// Função auxiliar para desenhar gráfico de barras (comentada - não utilizada no momento)
/* function drawBarChart(
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  data: { label: string; value: number; color: string }[],
  maxValue?: number
) {
  const max = maxValue || Math.max(...data.map(d => d.value))
  const barWidth = width / data.length
  const padding = 5

  data.forEach((item, index) => {
    const barHeight = (item.value / max) * height
    const barX = x + index * barWidth + padding
    const barY = y + height - barHeight

    doc.setFillColor(item.color)
    doc.rect(barX, barY, barWidth - padding * 2, barHeight, 'F')

    // Label
    doc.setFontSize(8)
    doc.setTextColor(0, 0, 0)
    doc.text(item.value.toString(), barX + (barWidth - padding * 2) / 2, barY - 2, {
      align: 'center'
    })
  })

  // Labels no eixo X
  doc.setFontSize(7)
  data.forEach((item, index) => {
    const barX = x + index * barWidth + padding
    const labelLines = doc.splitTextToSize(item.label, barWidth - padding * 2)
    doc.text(labelLines, barX + (barWidth - padding * 2) / 2, y + height + 5, {
      align: 'center'
    })
  })
} */

// Função para normalizar texto e garantir codificação correta para PDF
function normalizePdfText(text: string): string {
  if (!text) return ''

  // Remove caracteres de controle e normaliza Unicode
  let normalized = text
    .normalize('NFC') // Normalização canônica (composição)
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove caracteres de controle
    .replace(/[\uFEFF\uFFFE\uFFFF]/g, '') // Remove BOM e caracteres inválidos
    .trim()

  // Garante que acentos sejam preservados corretamente
  // Mapeamento explícito de caracteres problemáticos
  const charMap: { [key: string]: string } = {
    'À': 'À', 'Á': 'Á', 'Â': 'Â', 'Ã': 'Ã', 'Ä': 'Ä',
    'È': 'È', 'É': 'É', 'Ê': 'Ê', 'Ë': 'Ë',
    'Ì': 'Ì', 'Í': 'Í', 'Î': 'Î', 'Ï': 'Ï',
    'Ò': 'Ò', 'Ó': 'Ó', 'Ô': 'Ô', 'Õ': 'Õ', 'Ö': 'Ö',
    'Ù': 'Ù', 'Ú': 'Ú', 'Û': 'Û', 'Ü': 'Ü',
    'Ç': 'Ç', 'Ñ': 'Ñ',
    'à': 'à', 'á': 'á', 'â': 'â', 'ã': 'ã', 'ä': 'ä',
    'è': 'è', 'é': 'é', 'ê': 'ê', 'ë': 'ë',
    'ì': 'ì', 'í': 'í', 'î': 'î', 'ï': 'ï',
    'ò': 'ò', 'ó': 'ó', 'ô': 'ô', 'õ': 'õ', 'ö': 'ö',
    'ù': 'ù', 'ú': 'ú', 'û': 'û', 'ü': 'ü',
    'ç': 'ç', 'ñ': 'ñ'
  }

  // Aplica mapeamento de caracteres
  normalized = normalized.split('').map(char => charMap[char] || char).join('')

  return normalized
}

// Função para criar gráfico de pizza circular melhorado
function createPieChart(
  doc: jsPDF,
  centerX: number,
  centerY: number,
  radius: number,
  data: { label: string; value: number; color: string }[]
) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = -Math.PI / 2 // Começar no topo (12h)

  // Desenhar cada fatia
  data.forEach((item) => {
    const percentage = (item.value / total) * 100
    const sliceAngle = (percentage / 100) * 2 * Math.PI
    const endAngle = currentAngle + sliceAngle

    // Converter cor hex para RGB
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 0, g: 0, b: 0 }
    }

    const rgb = hexToRgb(item.color)
    doc.setFillColor(rgb.r, rgb.g, rgb.b)

    // Criar array de pontos para a fatia
    const points: [number, number][] = [[centerX, centerY]]
    const steps = 50
    for (let i = 0; i <= steps; i++) {
      const angle = currentAngle + (sliceAngle * i) / steps
      points.push([
        centerX + radius * Math.cos(angle),
        centerY + radius * Math.sin(angle)
      ])
    }

    // Desenhar a fatia como triângulos
    for (let i = 1; i < points.length - 1; i++) {
      doc.triangle(
        points[0][0], points[0][1],
        points[i][0], points[i][1],
        points[i + 1][0], points[i + 1][1],
        'F'
      )
    }

    // Adicionar porcentagem no centro da fatia
    if (percentage > 5) {
      const labelAngle = currentAngle + sliceAngle / 2
      const labelRadius = radius * 0.65
      const labelX = centerX + labelRadius * Math.cos(labelAngle)
      const labelY = centerY + labelRadius * Math.sin(labelAngle)

      doc.setTextColor(255, 255, 255)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.text(`${percentage.toFixed(1)}%`, labelX, labelY, { align: 'center' })
    }

    currentAngle = endAngle
  })

  // Legenda abaixo do gráfico
  let legendY = centerY + radius + 12
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)

  data.forEach((item, index) => {
    const percentage = (item.value / total) * 100
    const legendX = centerX - radius + (index % 2) * (radius + 15)

    if (index % 2 === 0 && index > 0) {
      legendY += 6
    }

    const rgb = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(item.color)
    if (rgb) {
      doc.setFillColor(parseInt(rgb[1], 16), parseInt(rgb[2], 16), parseInt(rgb[3], 16))
    }
    doc.roundedRect(legendX, legendY - 3, 4, 4, 0.5, 0.5, 'F')
    doc.text(`${item.label}: ${item.value} (${percentage.toFixed(1)}%)`, legendX + 6, legendY)
  })
}

export async function generatePDFReport(
  actions: ActionPlan[],
  sectors: Sector[],
  options: ReportOptions
) {
  const doc = new jsPDF()
  let yPosition = 20

  // Filtrar ações
  let filteredActions = actions
  if (options.sectorFilter && options.sectorFilter !== 'all') {
    filteredActions = filteredActions.filter(a => a.sector === options.sectorFilter)
  }
  if (options.statusFilter && options.statusFilter !== 'all') {
    filteredActions = filteredActions.filter(a => a.status === options.statusFilter)
  }
  if (options.priorityFilter && options.priorityFilter !== 'all') {
    filteredActions = filteredActions.filter(a => a.priority === options.priorityFilter)
  }

  // ========== CAPA ==========
  doc.setFillColor(16, 185, 129) // verde
  doc.rect(0, 0, 210, 297, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(32)
  doc.setFont('helvetica', 'bold')
  doc.text('Relatório de Gestão', 105, 120, { align: 'center' })
  doc.text('Planos de Ação', 105, 135, { align: 'center' })

  doc.setFontSize(14)
  doc.setFont('helvetica', 'normal')
  doc.text('Acompanhamento e Análise Completa', 105, 155, { align: 'center' })

  doc.setFontSize(11)
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })}`, 105, 250, { align: 'center' })
  doc.text(`às ${new Date().toLocaleTimeString('pt-BR')}`, 105, 258, { align: 'center' })

  // Nova página para conteúdo
  doc.addPage()
  doc.setTextColor(0, 0, 0)
  yPosition = 20

  // ========== SUMÁRIO EXECUTIVO ==========
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(16, 185, 129)
  doc.text('Sumário Executivo', 15, yPosition)
  yPosition += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(60, 60, 60)

  const totalActions = filteredActions.length
  const completed = filteredActions.filter(a => a.status === 'Concluído').length
  const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

  const summaryText = [
    `Este relatório apresenta uma análise completa dos ${totalActions} planos de ação registrados no sistema.`,
    `A taxa de conclusão atual é de ${completionRate}%, com ${completed} ações concluídas.`,
    '',
    'O documento está estruturado em 4 seções principais:',
    '• Visão Geral - métricas e indicadores chave (8 cards coloridos)',
    '• Análise Gráfica - gráficos de pizza circulares com percentuais',
    '• Timeline - top 10 próximas entregas com indicadores de urgência',
    '• Planos de Ação - tabela geral consolidada + detalhamento individual (5W2H)'
  ]

  summaryText.forEach(line => {
    if (line === '') {
      yPosition += 3
    } else {
      const lines = doc.splitTextToSize(line, 180)
      doc.text(lines, 15, yPosition)
      yPosition += lines.length * 6
    }
  })

  yPosition += 10
  doc.setDrawColor(200, 200, 200)
  doc.line(15, yPosition, 195, yPosition)
  yPosition += 15

  // ========== 1. VISÃO GERAL ==========
  if (options.includeOverview) {
    const totalActions = filteredActions.length
    const completed = filteredActions.filter(a => a.status === 'Concluído').length
    const inProgress = filteredActions.filter(a => a.status === 'Em Andamento').length
    const pending = filteredActions.filter(a => a.status === 'Pendente').length
    const cancelled = filteredActions.filter(a => a.status === 'Cancelado').length
    const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

    const today = new Date()
    const delayed = filteredActions.filter(a => {
      const deadline = new Date(a.deadline)
      return deadline < today && a.status !== 'Concluído' && a.status !== 'Cancelado'
    }).length

    const highPriority = filteredActions.filter(a => a.priority === 'Alta' || a.priority === 'Crítica').length

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129)
    doc.text('1. Visão Geral', 15, yPosition)
    yPosition += 3
    doc.setDrawColor(16, 185, 129)
    doc.setLineWidth(0.5)
    doc.line(15, yPosition, 195, yPosition)
    yPosition += 10

    doc.setTextColor(0, 0, 0)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)

    // Cards de métricas (2x4)
    const cardData = [
      { label: 'Total de Ações', value: totalActions.toString(), color: [59, 130, 246] },
      { label: 'Concluídas', value: completed.toString(), color: [16, 185, 129] },
      { label: 'Em Andamento', value: inProgress.toString(), color: [251, 146, 60] },
      { label: 'Pendentes', value: pending.toString(), color: [234, 179, 8] },
      { label: 'Taxa de Conclusão', value: `${completionRate}%`, color: [16, 185, 129] },
      { label: 'Atrasadas', value: delayed.toString(), color: [239, 68, 68] },
      { label: 'Alta Prioridade', value: highPriority.toString(), color: [220, 38, 38] },
      { label: 'Canceladas', value: cancelled.toString(), color: [107, 114, 128] },
    ]

    const cardWidth = 45
    const cardHeight = 25
    let cardX = 15
    let cardY = yPosition

    cardData.forEach((card, index) => {
      // Desenhar card
      doc.setFillColor(card.color[0], card.color[1], card.color[2])
      doc.roundedRect(cardX, cardY, cardWidth, cardHeight, 2, 2, 'F')

      // Valor
      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(20)
      doc.text(card.value, cardX + cardWidth / 2, cardY + 12, { align: 'center' })

      // Label
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.text(card.label, cardX + cardWidth / 2, cardY + 20, { align: 'center' })

      // Próximo card
      if ((index + 1) % 4 === 0) {
        cardX = 15
        cardY += cardHeight + 5
      } else {
        cardX += cardWidth + 5
      }
    })

    yPosition = cardY + 10
  }

  // ========== 2. GRÁFICOS ==========
  if (options.includeCharts && filteredActions.length > 0) {
    if (yPosition > 220) {
      doc.addPage()
      yPosition = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129)
    doc.text('2. Análise por Gráficos', 15, yPosition)
    yPosition += 3
    doc.setDrawColor(16, 185, 129)
    doc.line(15, yPosition, 195, yPosition)
    yPosition += 10

    doc.setTextColor(0, 0, 0)

    // 2.1 Distribuição por Status (Pizza + Tabela lado a lado)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('2.1 Distribuição por Status', 15, yPosition)
    yPosition += 8

    const statusData = [
      {
        label: 'Pendente',
        value: filteredActions.filter(a => a.status === 'Pendente').length,
        color: '#eab308'
      },
      {
        label: 'Em Andamento',
        value: filteredActions.filter(a => a.status === 'Em Andamento').length,
        color: '#3b82f6'
      },
      {
        label: 'Concluído',
        value: filteredActions.filter(a => a.status === 'Concluído').length,
        color: '#10b981'
      },
      {
        label: 'Cancelado',
        value: filteredActions.filter(a => a.status === 'Cancelado').length,
        color: '#6b7280'
      },
    ].filter(item => item.value > 0)

    // Layout lado a lado: Gráfico de pizza à esquerda + Tabela à direita
    const chartStartX = 20
    const tableStartX = 110

    // Gráfico de pizza circular
    createPieChart(doc, chartStartX + 30, yPosition + 30, 22, statusData)

    // Tabela de Status
    const statusTableData = statusData.map(s => {
      const total = filteredActions.length
      const percentage = ((s.value / total) * 100).toFixed(1)
      return [s.label, s.value.toString(), `${percentage}%`]
    })

    autoTable(doc, {
      startY: yPosition,
      head: [['Status', 'Qtd', '%']],
      body: statusTableData,
      theme: 'grid',
      headStyles: {
        fillColor: [16, 185, 129],
        fontSize: 9,
        fontStyle: 'bold'
      },
      margin: { left: tableStartX },
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 20, halign: 'center' }
      }
    })

    yPosition = Math.max(yPosition + 70, (doc as any).lastAutoTable.finalY + 10)

    // 2.2 Distribuição por Prioridade (Barra + Tabela lado a lado)
    if (yPosition > 200) {
      doc.addPage()
      yPosition = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('2.2 Distribuição por Prioridade', 15, yPosition)
    yPosition += 8

    const priorityData = [
      {
        label: 'Baixa',
        value: filteredActions.filter(a => a.priority === 'Baixa').length,
        color: '#3b82f6'
      },
      {
        label: 'Média',
        value: filteredActions.filter(a => a.priority === 'Média').length,
        color: '#f59e0b'
      },
      {
        label: 'Alta',
        value: filteredActions.filter(a => a.priority === 'Alta').length,
        color: '#ef4444'
      },
      {
        label: 'Crítica',
        value: filteredActions.filter(a => a.priority === 'Crítica').length,
        color: '#dc2626'
      },
    ].filter(item => item.value > 0)

    // Layout lado a lado: Gráfico de barras à esquerda + Tabela à direita
    const priorityChartStartX = 20
    const priorityTableStartX = 110

    // Gráfico de Barras Horizontais
    const barHeight = 12
    const maxPriorityValue = Math.max(...priorityData.map(d => d.value))
    const barMaxWidth = 70

    priorityData.forEach((item, index) => {
      const barY = yPosition + index * (barHeight + 4)
      const barWidthCalc = (item.value / maxPriorityValue) * barMaxWidth
      const percentage = ((item.value / filteredActions.length) * 100).toFixed(1)

      // Label da prioridade
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(0, 0, 0)
      doc.text(item.label, priorityChartStartX, barY + 8)

      // Barra
      const hexToRgb = (hex: string) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
        return result ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 }
      }

      const rgb = hexToRgb(item.color)
      doc.setFillColor(rgb.r, rgb.g, rgb.b)
      doc.roundedRect(priorityChartStartX + 25, barY, barWidthCalc, barHeight, 1, 1, 'F')

      // Valor e percentual
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.setTextColor(255, 255, 255)
      doc.text(`${item.value} (${percentage}%)`, priorityChartStartX + 28, barY + 8)
    })

    // Tabela de Prioridade
    const priorityTableData = priorityData.map(p => {
      const total = filteredActions.length
      const percentage = ((p.value / total) * 100).toFixed(1)
      return [p.label, p.value.toString(), `${percentage}%`]
    })

    autoTable(doc, {
      startY: yPosition,
      head: [['Prioridade', 'Qtd', '%']],
      body: priorityTableData,
      theme: 'grid',
      headStyles: {
        fillColor: [16, 185, 129],
        fontSize: 9,
        fontStyle: 'bold'
      },
      margin: { left: priorityTableStartX },
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 35 },
        1: { cellWidth: 20, halign: 'center' },
        2: { cellWidth: 20, halign: 'center' }
      }
    })

    yPosition = Math.max(yPosition + priorityData.length * (barHeight + 4) + 10, (doc as any).lastAutoTable.finalY + 10)

    // 2.3 Ações por Setor
    if (yPosition > 180) {
      doc.addPage()
      yPosition = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.setTextColor(0, 0, 0)
    doc.text('2.3 Ações por Setor', 15, yPosition)
    yPosition += 8

    const sectorCounts: { [key: string]: number } = {}
    filteredActions.forEach(action => {
      // Normalizar nome do setor
      const normalizedSector = normalizePdfText(action.sector)
      sectorCounts[normalizedSector] = (sectorCounts[normalizedSector] || 0) + 1
    })

    const sectorData = Object.entries(sectorCounts).map(([name, value]) => ({
      label: normalizePdfText(name), // Garantir normalização
      value,
      color: filteredActions.find(a => normalizePdfText(a.sector) === name)?.sectorColor || '#10b981',
    }))

    if (sectorData.length > 0) {
      // Layout lado a lado: Gráfico de pizza + Tabela
      const chartStartX = 20
      const tableStartX = 110

      // Gráfico de pizza à esquerda
      createPieChart(doc, chartStartX + 30, yPosition + 30, 22, sectorData)

      // Tabela à direita
      const tableData = sectorData.map(s => {
        const total = filteredActions.length
        const percentage = ((s.value / total) * 100).toFixed(1)
        return [normalizePdfText(s.label), s.value.toString(), `${percentage}%`]
      })

      autoTable(doc, {
        startY: yPosition,
        head: [['Setor', 'Qtd', '%']],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: [16, 185, 129],
          fontSize: 9,
          fontStyle: 'bold'
        },
        margin: { left: tableStartX },
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 40 },
          1: { cellWidth: 20, halign: 'center' },
          2: { cellWidth: 20, halign: 'center' }
        }
      })

      yPosition = Math.max(yPosition + 70, (doc as any).lastAutoTable.finalY + 10)

      // Adicionar análises críticas dos setores
      yPosition += 10

      // NOVA PÁGINA para análise crítica
      if (yPosition > 180) {
        doc.addPage()
        yPosition = 20
      }

      // Título da seção de Análise Crítica
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(16, 185, 129)
      doc.text('ANÁLISE CRÍTICA POR SETOR', 15, yPosition)
      yPosition += 3
      doc.setDrawColor(16, 185, 129)
      doc.setLineWidth(0.5)
      doc.line(15, yPosition, 195, yPosition)
      yPosition += 10

      // Processar TODOS os setores que possuem ações (independente de ter análise ou não)
      const allSectorsInReport = sectorData.map(sd => {
        const sector = sectors.find(s => s.name === sd.label)
        return {
          name: sd.label,
          hasAnalysis: sector && sector.analysis && sector.analysis.trim().length > 0,
          analysis: sector?.analysis || '',
          actionCount: sd.value
        }
      })

      // Renderizar cada setor
      allSectorsInReport.forEach((sectorInfo) => {
        // Verificar se precisa de nova página
        if (yPosition > 240) {
          doc.addPage()
          yPosition = 20
        }

        // Normalizar o nome do setor para garantir codificação correta
        const normalizedSectorName = normalizePdfText(sectorInfo.name).toUpperCase()

        // Box com fundo destacado para o nome do setor
        doc.setFillColor(240, 253, 244) // verde claro
        doc.rect(15, yPosition - 2, 180, 10, 'F')

        // NOME DO SETOR em formato obrigatório: ANÁLISE CRÍTICA – [NOME DO SETOR]
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11)
        doc.setTextColor(16, 185, 129)
        doc.text(`ANÁLISE CRÍTICA – ${normalizedSectorName}`, 17, yPosition + 4)
        yPosition += 14

        if (sectorInfo.hasAnalysis) {
          // Normalizar texto da análise
          const normalizedAnalysis = normalizePdfText(sectorInfo.analysis)

          // Verificar se a análise contém estrutura de "Pontos Fortes" e "Pontos de Melhoria"
          const hasStructuredAnalysis = normalizedAnalysis.includes('Pontos Fortes') ||
                                       normalizedAnalysis.includes('Pontos de Melhoria')

          if (hasStructuredAnalysis) {
            // Renderizar análise estruturada
            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9)
            doc.setTextColor(60, 60, 60)
            const analysisLines = doc.splitTextToSize(normalizedAnalysis, 175)
            doc.text(analysisLines, 17, yPosition)
            yPosition += analysisLines.length * 5 + 10
          } else {
            // Renderizar análise como texto corrido (institucional)
            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9)
            doc.setTextColor(60, 60, 60)
            const analysisLines = doc.splitTextToSize(normalizedAnalysis, 175)
            doc.text(analysisLines, 17, yPosition)
            yPosition += analysisLines.length * 5 + 10
          }
        } else {
          // Setor sem análise - exibir mensagem padrão
          doc.setFont('helvetica', 'italic')
          doc.setFontSize(9)
          doc.setTextColor(120, 120, 120)
          doc.text('Não há análise crítica registrada para este setor no período avaliado.', 17, yPosition)
          yPosition += 12
        }
      })
    }
  }

  // ========== 3. TIMELINE ==========
  if (filteredActions.length > 0) {
    // Adiciona página somente se não for primeira página
    if (yPosition > 20 || options.includeCharts) {
      doc.addPage()
    }
    yPosition = 20

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129)
    doc.text('3. Timeline - Próximas Entregas', 15, yPosition)
    yPosition += 3
    doc.setDrawColor(16, 185, 129)
    doc.line(15, yPosition, 195, yPosition)
    yPosition += 10

    doc.setTextColor(0, 0, 0)

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const activeActions = filteredActions
      .filter(a => a.status !== 'Concluído' && a.status !== 'Cancelado')
      .map(action => {
        const deadline = new Date(action.deadline)
        deadline.setHours(0, 0, 0, 0)
        const daysRemaining = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        return { ...action, daysRemaining }
      })
      .sort((a, b) => a.daysRemaining - b.daysRemaining)
      .slice(0, 10) // Top 10 próximas

    if (activeActions.length > 0) {
      activeActions.forEach((action) => {
        if (yPosition > 260) {
          doc.addPage()
          yPosition = 20
        }

        const isUrgent = action.daysRemaining <= 7

        // Barra lateral colorida
        doc.setFillColor(action.sectorColor)
        doc.rect(15, yPosition - 2, 2, 16, 'F')

        // Dias restantes - destaque
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(14)
        if (isUrgent && action.daysRemaining >= 0) {
          doc.setTextColor(239, 68, 68)
        } else if (action.daysRemaining < 0) {
          doc.setTextColor(220, 38, 38)
        } else {
          doc.setTextColor(16, 185, 129)
        }
        const daysText = action.daysRemaining < 0
          ? `${Math.abs(action.daysRemaining)}d atraso`
          : `${action.daysRemaining}d`
        doc.text(daysText, 190, yPosition + 4, { align: 'right' })

        // Título
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(10)
        doc.setTextColor(0, 0, 0)
        const normalizedActionTitle = normalizePdfText(action.title)
        const titleLines = doc.splitTextToSize(normalizedActionTitle, 150)
        doc.text(titleLines[0], 20, yPosition + 4)

        // Informações
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        doc.text(
          `${normalizePdfText(action.sector)} | ${normalizePdfText(action.responsible)} | ${new Date(action.deadline).toLocaleDateString('pt-BR')}`,
          20,
          yPosition + 10
        )

        // Status e Prioridade
        doc.setFontSize(7)
        doc.text(`${action.status} - ${action.priority}`, 20, yPosition + 14)

        yPosition += 20
      })
    } else {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.text('Nenhuma ação pendente no momento', 15, yPosition)
      yPosition += 10
    }
  }

  // ========== 4. PLANOS DE AÇÃO ==========
  if (options.includeActions && filteredActions.length > 0) {
    doc.addPage()
    yPosition = 20

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129)
    doc.text('4. Planos de Ação', 15, yPosition)
    yPosition += 3
    doc.setDrawColor(16, 185, 129)
    doc.line(15, yPosition, 195, yPosition)
    yPosition += 10

    doc.setTextColor(0, 0, 0)

    // ========== 4.1 PLANO DE AÇÃO GERAL (TABELA) ==========
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(16, 185, 129)
    doc.text('4.1 Plano de Ação Geral', 15, yPosition)
    yPosition += 8

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(60, 60, 60)
    doc.text('Visão consolidada de todos os planos de ação com informações principais', 15, yPosition)
    yPosition += 8

    // Criar tabela geral
    const generalTableData = filteredActions.map((action, index) => {
      return [
        (index + 1).toString(),
        normalizePdfText(action.title),
        normalizePdfText(action.sector),
        normalizePdfText(action.responsible),
        new Date(action.deadline).toLocaleDateString('pt-BR'),
        action.status,
        action.priority
      ]
    })

    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Título', 'Setor', 'Responsável', 'Prazo', 'Status', 'Prioridade']],
      body: generalTableData,
      theme: 'striped',
      headStyles: {
        fillColor: [16, 185, 129],
        fontSize: 9,
        fontStyle: 'bold',
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 50 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30 },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 25, halign: 'center' },
        6: { cellWidth: 22, halign: 'center' }
      },
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      margin: { left: 15, right: 15 },
      didParseCell: (data) => {
        // Colorir células de Status
        if (data.column.index === 5 && data.section === 'body') {
          const status = data.cell.raw as string
          const statusColors: { [key: string]: [number, number, number] } = {
            'Pendente': [234, 179, 8],
            'Em Andamento': [59, 130, 246],
            'Concluído': [16, 185, 129],
            'Cancelado': [107, 114, 128]
          }
          if (statusColors[status]) {
            data.cell.styles.fillColor = statusColors[status]
            data.cell.styles.textColor = [255, 255, 255]
            data.cell.styles.fontStyle = 'bold'
          }
        }
        // Colorir células de Prioridade
        if (data.column.index === 6 && data.section === 'body') {
          const priority = data.cell.raw as string
          const priorityColors: { [key: string]: [number, number, number] } = {
            'Baixa': [59, 130, 246],
            'Média': [245, 158, 11],
            'Alta': [239, 68, 68],
            'Crítica': [220, 38, 38]
          }
          if (priorityColors[priority]) {
            data.cell.styles.fillColor = priorityColors[priority]
            data.cell.styles.textColor = [255, 255, 255]
            data.cell.styles.fontStyle = 'bold'
          }
        }
      }
    })

    yPosition = (doc as any).lastAutoTable.finalY + 15

    // ========== 4.2 PLANO DE AÇÃO DETALHADO ==========
    doc.addPage()
    yPosition = 20

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.setTextColor(16, 185, 129)
    doc.text('4.2 Plano de Ação Detalhado', 15, yPosition)
    yPosition += 8

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(60, 60, 60)
    doc.text('Detalhamento completo de cada plano de ação com metodologia 5W2H', 15, yPosition)
    yPosition += 15

    filteredActions.forEach((action, index) => {
      if (index > 0) {
        doc.addPage()
        yPosition = 20
      }

      // Cabeçalho da ação com número
      doc.setFillColor(16, 185, 129)
      doc.rect(15, yPosition - 5, 180, 14, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text(`Plano de Ação ${index + 1} de ${filteredActions.length}`, 20, yPosition + 2)

      doc.setFontSize(12)
      const normalizedTitle = normalizePdfText(action.title)
      const titleLines = doc.splitTextToSize(normalizedTitle, 160)
      doc.text(titleLines[0], 20, yPosition + 8)
      yPosition += 14

      // Badges
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')

      // Setor
      const sectorColor = action.sectorColor
      doc.setFillColor(sectorColor)
      doc.roundedRect(15, yPosition, 30, 6, 1, 1, 'F')
      doc.setTextColor(255, 255, 255)
      doc.text(normalizePdfText(action.sector), 30, yPosition + 4, { align: 'center' })

      // Status
      const statusColors: { [key: string]: string } = {
        'Pendente': '#eab308',
        'Em Andamento': '#3b82f6',
        'Concluído': '#10b981',
        'Cancelado': '#6b7280'
      }
      doc.setFillColor(statusColors[action.status] || '#6b7280')
      doc.roundedRect(48, yPosition, 30, 6, 1, 1, 'F')
      doc.text(action.status, 63, yPosition + 4, { align: 'center' })

      // Prioridade
      const priorityColors: { [key: string]: string } = {
        'Baixa': '#3b82f6',
        'Média': '#f59e0b',
        'Alta': '#ef4444',
        'Crítica': '#dc2626'
      }
      doc.setFillColor(priorityColors[action.priority] || '#6b7280')
      doc.roundedRect(81, yPosition, 25, 6, 1, 1, 'F')
      doc.text(action.priority, 93.5, yPosition + 4, { align: 'center' })

      yPosition += 12

      doc.setTextColor(0, 0, 0)

      // Por quê? (com fundo destacado)
      doc.setFillColor(240, 253, 244) // verde claro
      doc.rect(15, yPosition - 2, 180, 8, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(16, 185, 129)
      doc.text('POR QUÊ?', 17, yPosition + 3)
      yPosition += 10

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(0, 0, 0)
      const normalizedDescription = normalizePdfText(action.description)
      const descLines = doc.splitTextToSize(normalizedDescription, 175)
      doc.text(descLines, 17, yPosition)
      yPosition += descLines.length * 5 + 8

      // Como? (com fundo destacado)
      doc.setFillColor(240, 253, 244) // verde claro
      doc.rect(15, yPosition - 2, 180, 8, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(16, 185, 129)
      doc.text('COMO?', 17, yPosition + 3)
      yPosition += 10

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(0, 0, 0)
      const normalizedHow = normalizePdfText(action.how)
      const howLines = doc.splitTextToSize(normalizedHow, 175)
      doc.text(howLines, 17, yPosition)
      yPosition += howLines.length * 5 + 10

      // Informações em tabela
      const infoData = [
        ['Responsável', normalizePdfText(action.responsible)],
        ['Prazo', new Date(action.deadline).toLocaleDateString('pt-BR')],
        ['Custo', `R$ ${action.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`],
      ]

      if (action.indicator) {
        infoData.push(['Indicador', normalizePdfText(action.indicator)])
      }

      autoTable(doc, {
        startY: yPosition,
        body: infoData,
        theme: 'plain',
        margin: { left: 15 },
        styles: { fontSize: 9, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 40, fontStyle: 'bold', textColor: [16, 185, 129] },
          1: { cellWidth: 140 },
        },
      })

      yPosition = (doc as any).lastAutoTable.finalY + 10

      // Evidências
      if (options.includeEvidences && action.evidences && action.evidences.length > 0) {
        // Fundo destacado para evidências
        if (yPosition > 250) {
          doc.addPage()
          yPosition = 20
        }

        doc.setFillColor(240, 253, 244) // verde claro
        doc.rect(15, yPosition - 2, 180, 8, 'F')
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(10)
        doc.setTextColor(16, 185, 129)
        doc.text(`EVIDÊNCIAS (${action.evidences.length})`, 17, yPosition + 3)
        yPosition += 10

        doc.setTextColor(0, 0, 0)

        action.evidences.forEach((evidence, evidx) => {
          if (yPosition > 270) {
            doc.addPage()
            yPosition = 20
          }

          // Box para cada evidência
          const boxHeight = 25
          doc.setFillColor(249, 250, 251)
          doc.roundedRect(17, yPosition - 2, 176, boxHeight, 2, 2, 'FD')

          doc.setFont('helvetica', 'bold')
          doc.setFontSize(9)
          doc.setTextColor(16, 185, 129)
          doc.text(`${evidx + 1}. ${normalizePdfText(evidence.name)}`, 20, yPosition + 3)
          yPosition += 7

          doc.setFont('helvetica', 'normal')
          doc.setFontSize(8)
          doc.setTextColor(60, 60, 60)
          const normalizedEvidenceDesc = normalizePdfText(evidence.description)
          const evidDescLines = doc.splitTextToSize(normalizedEvidenceDesc, 168)
          doc.text(evidDescLines, 20, yPosition)
          yPosition += evidDescLines.length * 4

          if (evidence.url) {
            doc.setFont('helvetica', 'italic')
            doc.setFontSize(7)
            doc.setTextColor(59, 130, 246)
            doc.text(`🔗 ${normalizePdfText(evidence.url)}`, 20, yPosition + 3)
            doc.setTextColor(0, 0, 0)
          }

          yPosition += boxHeight - 7 + 5
        })

        yPosition += 5
      }
    })
  }

  // ========== RODAPÉ EM TODAS AS PÁGINAS ==========
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)

    // Linha superior do rodapé
    doc.setDrawColor(16, 185, 129)
    doc.setLineWidth(0.5)
    doc.line(15, 285, 195, 285)

    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text(
      `Página ${i} de ${pageCount}`,
      105,
      290,
      { align: 'center' }
    )
    doc.text(
      'Gestão de Planos de Ação',
      195,
      290,
      { align: 'right' }
    )
  }

  // Salvar PDF
  const filename = `relatorio-planos-acao-${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(filename)
}
