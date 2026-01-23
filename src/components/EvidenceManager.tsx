import { useState } from 'react'
import type { Evidence, EvidenceType } from '@/types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { FileText, Image, Link as LinkIcon, Trash2, Download, ExternalLink, Plus } from 'lucide-react'
import { toast } from 'sonner'

interface EvidenceManagerProps {
  evidences: Evidence[]
  onEvidencesChange: (evidences: Evidence[]) => void
}

export function EvidenceManager({ evidences, onEvidencesChange }: EvidenceManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    type: 'document' as EvidenceType,
    name: '',
    description: '',
    url: '',
    file: null as File | null,
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tamanho (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Arquivo muito grande. Tamanho máximo: 5MB')
        return
      }
      setFormData({ ...formData, file, name: formData.name || file.name })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.description) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    if (formData.type === 'link' && !formData.url) {
      toast.error('Informe a URL do link')
      return
    }

    if ((formData.type === 'document' || formData.type === 'image') && !formData.file) {
      toast.error('Selecione um arquivo')
      return
    }

    let fileData: string | undefined

    if (formData.file) {
      // Converter arquivo para base64
      const reader = new FileReader()
      fileData = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result as string)
        reader.readAsDataURL(formData.file!)
      })
    }

    const newEvidence: Evidence = {
      id: Date.now().toString(),
      type: formData.type,
      name: formData.name,
      description: formData.description,
      url: formData.url || undefined,
      fileData,
      createdAt: new Date().toISOString(),
    }

    onEvidencesChange([...evidences, newEvidence])
    toast.success('Evidência adicionada com sucesso!')
    resetForm()
    setIsDialogOpen(false)
  }

  const resetForm = () => {
    setFormData({
      type: 'document',
      name: '',
      description: '',
      url: '',
      file: null,
    })
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta evidência?')) {
      onEvidencesChange(evidences.filter(e => e.id !== id))
      toast.success('Evidência excluída')
    }
  }

  const handleDownload = (evidence: Evidence) => {
    if (evidence.fileData) {
      const link = document.createElement('a')
      link.href = evidence.fileData
      link.download = evidence.name
      link.click()
    }
  }

  const getIcon = (type: EvidenceType) => {
    switch (type) {
      case 'document':
        return <FileText className="h-5 w-5 text-blue-600" />
      case 'image':
        return <Image className="h-5 w-5 text-green-600" />
      case 'link':
        return <LinkIcon className="h-5 w-5 text-purple-600" />
    }
  }

  const getTypeName = (type: EvidenceType) => {
    switch (type) {
      case 'document':
        return 'Documento'
      case 'image':
        return 'Imagem'
      case 'link':
        return 'Link'
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Evidências</h3>
          <p className="text-sm text-muted-foreground">
            {evidences.length} {evidences.length === 1 ? 'evidência anexada' : 'evidências anexadas'}
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Evidência
        </Button>
      </div>

      {evidences.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {evidences.map((evidence) => (
            <Card key={evidence.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-1">{getIcon(evidence.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{evidence.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {evidence.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {getTypeName(evidence.type)} • {new Date(evidence.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        {evidence.type === 'link' && evidence.url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(evidence.url, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                        {evidence.fileData && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(evidence)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(evidence.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={(open) => {
        setIsDialogOpen(open)
        if (!open) resetForm()
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Adicionar Evidência</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Evidência *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value as EvidenceType, file: null, url: '' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="document">Documento (PDF, DOC, XLS, etc)</SelectItem>
                  <SelectItem value="image">Imagem (JPG, PNG, etc)</SelectItem>
                  <SelectItem value="link">Link/URL</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidence-name">Nome *</Label>
              <Input
                id="evidence-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Relatório de Análise"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidence-description">Descrição *</Label>
              <Textarea
                id="evidence-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descreva o que esta evidência representa"
                rows={3}
                required
              />
            </div>

            {formData.type === 'link' ? (
              <div className="space-y-2">
                <Label htmlFor="evidence-url">URL *</Label>
                <Input
                  id="evidence-url"
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  placeholder="https://exemplo.com"
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="evidence-file">Arquivo * (máx 5MB)</Label>
                <Input
                  id="evidence-file"
                  type="file"
                  accept={formData.type === 'image' ? 'image/*' : '*/*'}
                  onChange={handleFileChange}
                  required
                />
                {formData.file && (
                  <p className="text-sm text-muted-foreground">
                    Arquivo selecionado: {formData.file.name} ({(formData.file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => {
                setIsDialogOpen(false)
                resetForm()
              }}>
                Cancelar
              </Button>
              <Button type="submit">
                Adicionar Evidência
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
