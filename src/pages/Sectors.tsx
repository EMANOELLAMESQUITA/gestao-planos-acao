import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Sector } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

interface SectorsProps {
  sectors: Sector[]
  onSectorAdd: (sector: Omit<Sector, 'id'>) => void
  onSectorEdit: (id: string, sector: Partial<Sector>) => void
  onSectorDelete: (id: string) => void
  actionsCount: { [sectorName: string]: number }
}

const predefinedColors = [
  '#10b981', // green
  '#3b82f6', // blue
  '#ef4444', // red
  '#f59e0b', // orange
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
]

export function Sectors({ sectors, onSectorAdd, onSectorEdit, onSectorDelete, actionsCount }: SectorsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingSector, setEditingSector] = useState<Sector | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: '#10b981',
    description: '',
    analysis: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.color) {
      toast.error('Por favor, preencha o nome e escolha uma cor')
      return
    }

    if (editingSector) {
      onSectorEdit(editingSector.id, formData)
      toast.success('Setor atualizado com sucesso!')
    } else {
      onSectorAdd(formData)
      toast.success('Novo setor criado com sucesso!')
    }

    resetForm()
    setIsDialogOpen(false)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      color: '#10b981',
      description: '',
      analysis: '',
    })
    setEditingSector(null)
  }

  const handleEdit = (sector: Sector) => {
    setEditingSector(sector)
    setFormData({
      name: sector.name,
      color: sector.color,
      description: sector.description || '',
      analysis: sector.analysis || '',
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (sector: Sector) => {
    const count = actionsCount[sector.name] || 0
    if (count > 0) {
      toast.error(`Não é possível excluir o setor "${sector.name}" pois existem ${count} ações vinculadas a ele.`)
      return
    }

    if (confirm(`Tem certeza que deseja excluir o setor "${sector.name}"?`)) {
      onSectorDelete(sector.id)
      toast.success('Setor excluído com sucesso!')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Setores</h2>
          <p className="text-muted-foreground">Gerencie os setores da sua organização</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Novo Setor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingSector ? 'Editar Setor' : 'Novo Setor'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sector-name">Nome do Setor *</Label>
                <Input
                  id="sector-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Qualidade, Financeiro, TI"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Cor *</Label>
                <div className="space-y-3">
                  <div className="grid grid-cols-8 gap-2">
                    {predefinedColors.map(color => (
                      <button
                        key={color}
                        type="button"
                        className={`h-10 rounded-lg border-2 transition-all ${
                          formData.color === color ? 'border-foreground scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => setFormData({ ...formData, color })}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-20 h-10 cursor-pointer"
                    />
                    <span className="text-sm text-muted-foreground">
                      Ou escolha uma cor personalizada
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector-description">Descrição (opcional)</Label>
                <Textarea
                  id="sector-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Breve descrição do setor"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sector-analysis">Análise Crítica (opcional)</Label>
                <Textarea
                  id="sector-analysis"
                  value={formData.analysis}
                  onChange={(e) => setFormData({ ...formData, analysis: e.target.value })}
                  placeholder="Análise crítica do setor para relatórios&#10;&#10;Exemplo:&#10;Pontos Fortes:&#10;- Gestão estratégica eficiente e alinhada aos objetivos.&#10;&#10;Pontos de Melhoria:&#10;- Ampliar canais de comunicação com as equipes."
                  rows={6}
                />
                <p className="text-xs text-muted-foreground">
                  Esta análise aparecerá na seção "Análise Crítica por Setor" do relatório PDF.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => {
                  setIsDialogOpen(false)
                  resetForm()
                }}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingSector ? 'Atualizar' : 'Criar'} Setor
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {sectors.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum setor cadastrado</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Crie seu primeiro setor para começar a organizar suas ações
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Setor
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sectors.map(sector => {
            const count = actionsCount[sector.name] || 0
            return (
              <Card key={sector.id} className="overflow-hidden">
                <div
                  className="h-24"
                  style={{ backgroundColor: sector.color }}
                >
                  <div className="h-full flex items-center justify-center">
                    <Building2 className="h-12 w-12 text-white opacity-80" />
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{sector.name}</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(sector)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(sector)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {sector.description && (
                    <p className="text-sm text-muted-foreground mb-3">
                      {sector.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: sector.color }}
                    ></div>
                    <span className="text-sm font-medium">
                      {count} {count === 1 ? 'ação' : 'ações'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
