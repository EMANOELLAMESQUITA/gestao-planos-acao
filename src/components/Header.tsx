import { useState, useEffect, useRef } from 'react'
import { LayoutGrid, Settings, Image as ImageIcon, X, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'

export function Header() {
  const [logoUrl, setLogoUrl] = useState<string>('')
  const [tempLogoUrl, setTempLogoUrl] = useState<string>('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Carregar logo do localStorage
  useEffect(() => {
    const savedLogo = localStorage.getItem('appLogo')
    if (savedLogo) {
      setLogoUrl(savedLogo)
      setTempLogoUrl(savedLogo)
    }
  }, [])

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        reject(new Error('Por favor, selecione apenas arquivos de imagem'))
        return
      }

      // Validar tamanho (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('A imagem deve ter no máximo 5MB'))
        return
      }

      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (error) => reject(error)
    })
  }

  const handleFileSelect = async (file: File) => {
    try {
      const base64 = await convertToBase64(file)
      setTempLogoUrl(base64)
      toast.success('Imagem carregada com sucesso!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao carregar imagem')
    }
  }

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      await handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      await handleFileSelect(file)
    }
  }

  const handleSaveLogo = () => {
    if (!tempLogoUrl) {
      toast.error('Selecione uma imagem primeiro')
      return
    }
    localStorage.setItem('appLogo', tempLogoUrl)
    setLogoUrl(tempLogoUrl)
    setIsDialogOpen(false)
    toast.success('Logo salva com sucesso!')
  }

  const handleRemoveLogo = () => {
    localStorage.removeItem('appLogo')
    setLogoUrl('')
    setTempLogoUrl('')
    setIsDialogOpen(false)
    toast.success('Logo removida com sucesso!')
  }

  return (
    <header className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-6 py-6">
        <div className="flex items-center gap-3">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            {/* Logo clicável */}
            <DialogTrigger asChild>
              <button
                className="bg-white rounded-lg p-2 flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer group relative"
                style={{ minWidth: '48px', minHeight: '48px' }}
                title="Clique para configurar a logo"
              >
                {logoUrl ? (
                  <>
                    <img
                      src={logoUrl}
                      alt="Logo"
                      className="h-8 w-auto max-w-[120px] object-contain"
                      onError={(e) => {
                        // Se a imagem falhar ao carregar, mostrar ícone padrão
                        e.currentTarget.style.display = 'none'
                        const icon = document.getElementById('default-icon')
                        if (icon) icon.style.display = 'block'
                      }}
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Settings className="h-4 w-4 text-white" />
                    </div>
                  </>
                ) : (
                  <>
                    <LayoutGrid id="default-icon" className="h-7 w-7 text-primary" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Settings className="h-4 w-4 text-white" />
                    </div>
                  </>
                )}
              </button>
            </DialogTrigger>

            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Configurar Logo
                </DialogTitle>
                <DialogDescription>
                  Faça upload de uma imagem personalizada para o cabeçalho do sistema
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                {/* Área de Upload */}
                <div className="space-y-2">
                  <Label>Upload de Imagem</Label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragging
                        ? 'border-primary bg-primary/10'
                        : 'border-muted-foreground/25 hover:border-primary/50'
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-sm font-medium mb-1">
                      Clique para selecionar ou arraste uma imagem
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PNG, JPG, SVG ou GIF (máximo 5MB)
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                </div>

                {/* Preview da Logo */}
                {tempLogoUrl && (
                  <div className="space-y-2">
                    <Label>Pré-visualização</Label>
                    <div className="border rounded-lg p-4 bg-muted flex items-center justify-center min-h-[100px]">
                      <img
                        src={tempLogoUrl}
                        alt="Preview"
                        className="max-h-[80px] w-auto max-w-full object-contain"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={handleSaveLogo}
                    className="flex-1"
                    disabled={!tempLogoUrl}
                  >
                    Salvar Logo
                  </Button>
                  {logoUrl && (
                    <Button onClick={handleRemoveLogo} variant="destructive" className="flex items-center gap-2">
                      <X className="h-4 w-4" />
                      Remover
                    </Button>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <div>
            <h1 className="text-2xl font-bold">Gestão de Planos de Ação</h1>
            <p className="text-sm opacity-90">Organize e acompanhe seus planos de ação</p>
          </div>
        </div>
      </div>
    </header>
  )
}
