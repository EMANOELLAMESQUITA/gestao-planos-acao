import { LayoutGrid } from 'lucide-react'

export function Header() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-lg p-2">
            <LayoutGrid className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Gestão de Planos de Ação</h1>
            <p className="text-sm opacity-90">Organize e acompanhe seus planos de ação</p>
          </div>
        </div>
      </div>
    </header>
  )
}
