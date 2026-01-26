/**
 * Sistema de autenticação com localStorage
 * Gerencia usuários, senhas e níveis de acesso
 */

export type UserRole = 'gestor' | 'usuario'

export interface User {
  username: string
  password: string
  role: UserRole
  fullName: string
  createdAt: string
}

export interface AuthData {
  users: Record<string, User>
  currentUser: string | null
}

const STORAGE_KEY = 'auth_data'

/**
 * Obtém todos os dados de autenticação
 */
function getAuthData(): AuthData {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Erro ao carregar dados de autenticação:', error)
  }

  return {
    users: {},
    currentUser: null
  }
}

/**
 * Salva os dados de autenticação
 */
function saveAuthData(data: AuthData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error('Erro ao salvar dados de autenticação:', error)
  }
}

/**
 * Registra um novo usuário
 */
export function registerUser(
  username: string,
  password: string,
  fullName: string,
  role: UserRole = 'usuario'
): { success: boolean; message: string } {
  // Validações
  if (!username.trim()) {
    return { success: false, message: 'Nome de usuário é obrigatório' }
  }

  if (!password.trim()) {
    return { success: false, message: 'Senha é obrigatória' }
  }

  if (password.length < 4) {
    return { success: false, message: 'Senha deve ter pelo menos 4 caracteres' }
  }

  if (!fullName.trim()) {
    return { success: false, message: 'Nome completo é obrigatório' }
  }

  const authData = getAuthData()

  // Verificar se usuário já existe
  if (authData.users[username.toLowerCase()]) {
    return { success: false, message: 'Este usuário já existe' }
  }

  // Criar novo usuário
  const newUser: User = {
    username: username.toLowerCase(),
    password: password, // Em produção, use hash (bcrypt)
    role,
    fullName,
    createdAt: new Date().toISOString()
  }

  authData.users[username.toLowerCase()] = newUser
  saveAuthData(authData)

  return { success: true, message: 'Cadastro realizado com sucesso!' }
}

/**
 * Faz login do usuário
 */
export function loginUser(
  username: string,
  password: string
): { success: boolean; message: string; user?: User } {
  // Validações
  if (!username.trim() || !password.trim()) {
    return { success: false, message: 'Preencha todos os campos' }
  }

  const authData = getAuthData()
  const user = authData.users[username.toLowerCase()]

  // Verificar se usuário existe
  if (!user) {
    return { success: false, message: 'Usuário não encontrado' }
  }

  // Verificar senha
  if (user.password !== password) {
    return { success: false, message: 'Senha incorreta' }
  }

  // Salvar usuário logado
  authData.currentUser = user.username
  saveAuthData(authData)

  return {
    success: true,
    message: 'Login realizado com sucesso!',
    user
  }
}

/**
 * Faz logout do usuário
 */
export function logoutUser(): void {
  const authData = getAuthData()
  authData.currentUser = null
  saveAuthData(authData)
}

/**
 * Obtém o usuário atualmente logado
 */
export function getCurrentUser(): User | null {
  const authData = getAuthData()

  if (!authData.currentUser) {
    return null
  }

  return authData.users[authData.currentUser] || null
}

/**
 * Verifica se há um usuário logado
 */
export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}

/**
 * Verifica se o usuário atual é gestor
 */
export function isGestor(): boolean {
  const user = getCurrentUser()
  return user?.role === 'gestor'
}

/**
 * Lista todos os usuários (apenas para gestores)
 */
export function getAllUsers(): User[] {
  const authData = getAuthData()
  return Object.values(authData.users)
}

/**
 * Atualiza a senha do usuário
 */
export function updatePassword(
  username: string,
  oldPassword: string,
  newPassword: string
): { success: boolean; message: string } {
  const authData = getAuthData()
  const user = authData.users[username.toLowerCase()]

  if (!user) {
    return { success: false, message: 'Usuário não encontrado' }
  }

  if (user.password !== oldPassword) {
    return { success: false, message: 'Senha atual incorreta' }
  }

  if (newPassword.length < 4) {
    return { success: false, message: 'Nova senha deve ter pelo menos 4 caracteres' }
  }

  user.password = newPassword
  authData.users[username.toLowerCase()] = user
  saveAuthData(authData)

  return { success: true, message: 'Senha atualizada com sucesso!' }
}

/**
 * Remove um usuário (apenas para gestores)
 */
export function deleteUser(username: string): { success: boolean; message: string } {
  const currentUser = getCurrentUser()

  if (!currentUser || currentUser.role !== 'gestor') {
    return { success: false, message: 'Apenas gestores podem remover usuários' }
  }

  const authData = getAuthData()

  if (!authData.users[username.toLowerCase()]) {
    return { success: false, message: 'Usuário não encontrado' }
  }

  delete authData.users[username.toLowerCase()]
  saveAuthData(authData)

  return { success: true, message: 'Usuário removido com sucesso!' }
}

/**
 * Limpa todos os dados de autenticação (reset completo)
 */
export function resetAuthData(): void {
  localStorage.removeItem(STORAGE_KEY)
}
