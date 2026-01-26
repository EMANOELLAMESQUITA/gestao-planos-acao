/**
 * Gerenciador centralizado de armazenamento local
 * Todas as chaves do localStorage em um só lugar para fácil manutenção
 */

// Chaves do localStorage
export const STORAGE_KEYS = {
  // Autenticação
  CURRENT_USER: 'currentUser',

  // Dados principais
  ACTION_PLANS: 'actionPlans',
  SECTORS: 'sectors',

  // Configurações visuais
  APP_LOGO: 'appLogo',
  THEME: 'theme',

  // Preferências do usuário
  USER_PREFERENCES: 'userPreferences',
} as const

// Interface para preferências do usuário
export interface UserPreferences {
  // Notificações
  enableNotifications: boolean
  notificationSound: boolean

  // Visualização
  defaultView: 'overview' | 'analytics' | 'actions' | 'timeline' | 'reports' | 'sectors'
  compactMode: boolean

  // Filtros padrão
  defaultSectorFilter: string | null
  defaultStatusFilter: string | null
}

// Preferências padrão
export const DEFAULT_PREFERENCES: UserPreferences = {
  enableNotifications: true,
  notificationSound: false,
  defaultView: 'overview',
  compactMode: false,
  defaultSectorFilter: null,
  defaultStatusFilter: null,
}

/**
 * Obtém as preferências do usuário do localStorage
 */
export function getUserPreferences(): UserPreferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)
    if (saved) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) }
    }
  } catch (error) {
    console.error('Erro ao carregar preferências:', error)
  }
  return DEFAULT_PREFERENCES
}

/**
 * Salva as preferências do usuário no localStorage
 */
export function saveUserPreferences(preferences: Partial<UserPreferences>) {
  try {
    const current = getUserPreferences()
    const updated = { ...current, ...preferences }
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updated))
    return updated
  } catch (error) {
    console.error('Erro ao salvar preferências:', error)
    return getUserPreferences()
  }
}

/**
 * Reseta todas as preferências para os valores padrão
 */
export function resetUserPreferences() {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(DEFAULT_PREFERENCES))
    return DEFAULT_PREFERENCES
  } catch (error) {
    console.error('Erro ao resetar preferências:', error)
    return DEFAULT_PREFERENCES
  }
}

/**
 * Limpa todos os dados do aplicativo (útil para logout completo)
 */
export function clearAllAppData() {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
    return true
  } catch (error) {
    console.error('Erro ao limpar dados:', error)
    return false
  }
}

/**
 * Exporta todos os dados do aplicativo para backup
 */
export function exportAppData() {
  try {
    const data: Record<string, string | null> = {}
    Object.values(STORAGE_KEYS).forEach(key => {
      data[key] = localStorage.getItem(key)
    })
    return data
  } catch (error) {
    console.error('Erro ao exportar dados:', error)
    return null
  }
}

/**
 * Importa dados do aplicativo de um backup
 */
export function importAppData(data: Record<string, string | null>) {
  try {
    Object.entries(data).forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value)
      }
    })
    return true
  } catch (error) {
    console.error('Erro ao importar dados:', error)
    return false
  }
}
