import { useState } from 'react'
import type { ActionPlan, Evidence } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, User, DollarSign, Target, FileText, Image, Link as LinkIcon, Download, ExternalLink } from 'lucide-react'
import { EvidenceManager } from './EvidenceManager'

interface ActionDetailsProps {
  action: ActionPlan | null
  isOpen: boolean
  onClose: () => void
  onEvidencesChange: (actionId: string, evidences: Evidence[]) => void
}

export function ActionDetails({ action, isOpen, onClose, onEvidencesChange }: ActionDetailsProps) {
  if (!action) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pendente':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
      case 'Em Andamento':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'Concluído':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      case 'Cancelado':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
      default:
        return ''
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Baixa':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
      case 'Média':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
      case 'Alta':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
      case 'Crítica':
        return 'bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100'
      default:
        return ''
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div
              className="w-1 h-20 rounded-full flex-shrink-0"
              style={{ backgroundColor: action.sectorColor }}
            ></div>
            <div className="flex-1">
              <DialogTitle className="text-2xl">{action.title}</DialogTitle>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant="outline" style={{
                  backgroundColor: `${action.sectorColor}20`,
                  borderColor: action.sectorColor,
                  color: action.sectorColor,
                }}>
                  {action.sector}
                </Badge>
                <Badge className={getStatusColor(action.status)}>
                  {action.status}
                </Badge>
                <Badge className={getPriorityColor(action.priority)}>
                  {action.priority}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="details" className="mt-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="details">Detalhes</TabsTrigger>
            <TabsTrigger value="evidences">
              Evidências ({action.evidences?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6 mt-6">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">POR QUÊ?</h3>
              <p className="text-sm">{action.description}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">COMO?</h3>
              <p className="text-sm whitespace-pre-wrap">{action.how}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Responsável</p>
                    <p className="font-medium">{action.responsible}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Prazo</p>
                    <p className="font-medium">
                      {new Date(action.deadline).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 flex items-center gap-3">
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Custo</p>
                    <p className="font-medium">R$ {action.cost.toLocaleString('pt-BR')}</p>
                  </div>
                </CardContent>
              </Card>

              {action.indicator && (
                <Card>
                  <CardContent className="p-4 flex items-center gap-3">
                    <Target className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Indicador</p>
                      <p className="font-medium">{action.indicator}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="evidences" className="mt-6">
            <EvidenceManager
              evidences={action.evidences || []}
              onEvidencesChange={(newEvidences) => onEvidencesChange(action.id, newEvidences)}
            />
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
