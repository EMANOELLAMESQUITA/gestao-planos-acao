import { useState, useEffect } from 'react'
import { LayoutGrid, Settings, Image as ImageIcon, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function Header() {
  const [logoUrl, setLogoUrl] = useState<string>('')
  const [tempLogoUrl, setTempLogoUrl] = useState<string>('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  // Carregar logo do localStorage
  useEffect(() => {
    const savedLogo = localStorage.getItem('appLogo')
    if (savedLogo) {
      setLogoUrl(savedLogo)
      setTempLogoUrl(savedLogo)
    }
  }, [])

  const handleSaveLogo = () => {
    localStorage.setItem('appLogo', tempLogoUrl)
    setLogoUrl(tempLogoUrl)
    setIsDialogOpen(false)
  }

  const handleRemoveLogo = () => {
    localStorage.removeItem('appLogo')
    setLogoUrl('')
    setTempLogoUrl('')
    setIsDialogOpen(false)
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

            <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Configurar Logo
              </DialogTitle>
              <DialogDescription>
                Adicione uma logo personalizada para o cabeçalho do sistema
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="logoUrl">URL da Logo</Label>
                <Input
                  id="logoUrl"
                  placeholder="https://exemplo.com/logo.png"
                  value={tempLogoUrl}
                  onChange={(e) => setTempLogoUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Cole o link direto de uma imagem (PNG, JPG, SVG)
                </p>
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
                      onError={() => {
                        const preview = document.getElementById('logo-error')
                        if (preview) preview.style.display = 'block'
                      }}
                    />
                    <div id="logo-error" style={{ display: 'none' }} className="text-sm text-muted-foreground">
                      Não foi possível carregar a imagem. Verifique a URL.
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSaveLogo} className="flex-1">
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
