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

  // Cabeçalho
  doc.setFillColor(16, 185, 129) // verde
  doc.rect(0, 0, 210, 40, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text('Relatório de Planos de Ação', 105, 20, { align: 'center' })

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Gestão e Acompanhamento de Ações', 105, 30, { align: 'center' })

  doc.setTextColor(0, 0, 0)
  yPosition = 50

  // Data do relatório
  doc.setFontSize(10)
  doc.setFont('helvetica', 'italic')
  doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, 15, yPosition)
  yPosition += 15

  // Visão Geral
  if (options.includeOverview) {
    const totalActions = filteredActions.length
    const completed = filteredActions.filter(a => a.status === 'Concluído').length
    const inProgress = filteredActions.filter(a => a.status === 'Em Andamento').length
    const pending = filteredActions.filter(a => a.status === 'Pendente').length
    const completionRate = totalActions > 0 ? Math.round((completed / totalActions) * 100) : 0

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('1. Visão Geral', 15, yPosition)
    yPosition += 10

    const overviewData = [
      ['Total de Ações', totalActions.toString()],
      ['Concluídas', completed.toString()],
      ['Em Andamento', inProgress.toString()],
      ['Pendentes', pending.toString()],
      ['Taxa de Conclusão', `${completionRate}%`],
    ]

    autoTable(doc, {
      startY: yPosition,
      head: [['Métrica', 'Valor']],
      body: overviewData,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
      margin: { left: 15, right: 15 },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 15
  }

  // Adicionar nova página se necessário
  if (yPosition > 250) {
    doc.addPage()
    yPosition = 20
  }

  // Planos de Ação
  if (options.includeActions && filteredActions.length > 0) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('2. Planos de Ação', 15, yPosition)
    yPosition += 10

    const actionsData = filteredActions.map(action => [
      action.title,
      action.sector,
      action.status,
      action.priority,
      action.responsible,
      new Date(action.deadline).toLocaleDateString('pt-BR'),
    ])

    autoTable(doc, {
      startY: yPosition,
      head: [['Título', 'Setor', 'Status', 'Prioridade', 'Responsável', 'Prazo']],
      body: actionsData,
      theme: 'striped',
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255] },
      margin: { left: 15, right: 15 },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 25 },
        2: { cellWidth: 25 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { cellWidth: 25 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 15
  }

  // Detalhes das Ações
  if (options.includeActions && filteredActions.length > 0) {
    filteredActions.forEach((action, index) => {
      // Nova página para cada ação detalhada
      if (index > 0 || yPosition > 200) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text(`Ação ${index + 1}: ${action.title}`, 15, yPosition)
      yPosition += 8

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)

      // Descrição
      doc.setFont('helvetica', 'bold')
      doc.text('Por quê?', 15, yPosition)
      yPosition += 5
      doc.setFont('helvetica', 'normal')
      const descLines = doc.splitTextToSize(action.description, 180)
      doc.text(descLines, 15, yPosition)
      yPosition += descLines.length * 5 + 5

      // Como
      doc.setFont('helvetica', 'bold')
      doc.text('Como?', 15, yPosition)
      yPosition += 5
      doc.setFont('helvetica', 'normal')
      const howLines = doc.splitTextToSize(action.how, 180)
      doc.text(howLines, 15, yPosition)
      yPosition += howLines.length * 5 + 5

      // Informações adicionais
      const infoData = [
        ['Setor', action.sector],
        ['Status', action.status],
        ['Prioridade', action.priority],
        ['Responsável', action.responsible],
        ['Prazo', new Date(action.deadline).toLocaleDateString('pt-BR')],
        ['Custo', `R$ ${action.cost.toLocaleString('pt-BR')}`],
      ]

      if (action.indicator) {
        infoData.push(['Indicador', action.indicator])
      }

      autoTable(doc, {
        startY: yPosition,
        body: infoData,
        theme: 'plain',
        margin: { left: 15 },
        styles: { fontSize: 10 },
        columnStyles: {
          0: { cellWidth: 40, fontStyle: 'bold' },
          1: { cellWidth: 140 },
        },
      })

      yPosition = (doc as any).lastAutoTable.finalY + 10

      // Evidências
      if (options.includeEvidences && action.evidences.length > 0) {
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(12)
        doc.text(`Evidências (${action.evidences.length})`, 15, yPosition)
        yPosition += 5

        action.evidences.forEach((evidence, evidx) => {
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(10)
          doc.text(`${evidx + 1}. ${evidence.name}`, 20, yPosition)
          yPosition += 5

          doc.setFont('helvetica', 'normal')
          doc.setFontSize(9)
          const evidDescLines = doc.splitTextToSize(evidence.description, 170)
          doc.text(evidDescLines, 20, yPosition)
          yPosition += evidDescLines.length * 4 + 2

          doc.setFont('helvetica', 'italic')
          if (evidence.url) {
            doc.text(`URL: ${evidence.url}`, 20, yPosition)
            yPosition += 5
          }
          yPosition += 3
        })
      }
    })
  }

  // Rodapé em todas as páginas
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(128, 128, 128)
    doc.text(
      `Página ${i} de ${pageCount} | Gestão de Planos de Ação`,
      105,
      290,
      { align: 'center' }
    )
  }

  // Salvar PDF
  const filename = `relatorio-planos-acao-${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(filename)
}
