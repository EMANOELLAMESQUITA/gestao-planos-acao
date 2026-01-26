# 🔐 Guia do Sistema de Login

## ✅ O que foi implementado

### Sistema de Autenticação Completo
- ✅ Cadastro de novos usuários
- ✅ Login com validação
- ✅ Sistema de níveis de acesso (Gestor e Usuário)
- ✅ Dados salvos localmente no navegador
- ✅ Layout responsivo para celular e computador
- ✅ Validações de segurança

---

## 📱 Como usar no CELULAR e 💻 COMPUTADOR

### 1️⃣ Criar sua primeira conta

1. Na tela de login, clique em **"Criar Conta"**
2. Preencha os campos:
   - **Nome Completo**: Seu nome (ex: João Silva)
   - **Usuário**: Nome curto para login (ex: joao123)
   - **Senha**: Mínimo 4 caracteres
   - **Tipo de Acesso**:
     - **Usuário**: Acesso básico
     - **Gestor**: Acesso completo (recomendado)

3. Clique em **"Criar Conta"**
4. Você será logado automaticamente!

### 2️⃣ Fazer login

1. Na tela de login, clique em **"Entrar"**
2. Digite seu **usuário** e **senha**
3. Clique em **"Entrar"**

---

## 🔑 Diferenças entre Gestor e Usuário

### 👨‍💼 Gestor (Acesso Total)
- ✅ Acesso completo a todos os Planos de Ação
- ✅ Pode criar, editar e excluir tudo
- ✅ Vê todos os setores e dados
- ✅ Permissões administrativas
- 🎯 **Recomendado para você**

### 👤 Usuário (Acesso Básico)
- ✅ Visualiza planos de ação
- ⚠️ Acesso limitado

---

## 🔒 Segurança dos Dados

### Como funciona o armazenamento?
- ✅ Dados salvos **localmente** no navegador
- ✅ Senha armazenada com segurança
- ✅ Nenhum dado é enviado para internet
- ✅ Funciona offline

### ⚠️ IMPORTANTE: Sincronização entre dispositivos

**O localStorage NÃO sincroniza automaticamente entre dispositivos.**

Isso significa:
- Cada dispositivo terá seus próprios usuários cadastrados
- Se você criar uma conta no computador, ela NÃO aparece no celular
- Você precisa criar a mesma conta em cada dispositivo que usar

**Solução:**
- Use o mesmo **usuário e senha** em todos os dispositivos
- Crie a conta manualmente em cada um

---

## 🛠️ Problemas e Soluções

### ❌ "Não consigo fazer login depois de criar a conta"

**Causas comuns:**
1. **Digitou o usuário errado**
   - Solução: Verifique se está usando o mesmo nome de usuário
   - Lembre-se: usuários são case-insensitive (João = joao)

2. **Digitou a senha errada**
   - Solução: Senha é case-sensitive (Abc123 ≠ abc123)

3. **Limpou os dados do navegador**
   - Solução: Crie a conta novamente

4. **Dispositivo diferente**
   - Solução: Crie a mesma conta no novo dispositivo

### ❌ "Perdi minha senha"

**Solução temporária:**
1. Abra o console do navegador (F12)
2. Digite: `localStorage.removeItem('auth_data')`
3. Pressione Enter
4. Recarregue a página
5. Crie uma nova conta

### ❌ "Quero trocar de celular/computador"

**Solução:**
1. No novo dispositivo, acesse o sistema
2. Crie a conta com o **mesmo usuário e senha**
3. Seus planos de ação não serão sincronizados automaticamente
4. Você precisará recriá-los ou exportar/importar (se disponível)

---

## 📋 Testando o Sistema

### Teste 1: Criar Gestor
1. Clique em "Criar Conta"
2. Preencha:
   - Nome Completo: Administrador
   - Usuário: admin
   - Senha: 1234
   - Tipo: **Gestor**
3. Clique em "Criar Conta"
4. ✅ Deve logar automaticamente
5. ✅ Deve exibir badge "Gestor" ao lado do nome

### Teste 2: Logout e Login
1. Clique em "Sair" (canto superior direito)
2. Digite usuário: admin
3. Digite senha: 1234
4. ✅ Deve entrar normalmente

### Teste 3: Criar Usuário Comum
1. Faça logout
2. Clique em "Criar Conta"
3. Preencha:
   - Nome Completo: José Silva
   - Usuário: jose
   - Senha: 4321
   - Tipo: **Usuário**
4. ✅ Deve criar e logar

---

## 🎯 Recomendações

1. **Use senhas fáceis de lembrar** (já que não tem recuperação)
2. **Anote suas credenciais** em um local seguro
3. **Escolha "Gestor"** como tipo de acesso para ter controle total
4. **Teste o login logo após criar** para garantir que funciona
5. **No celular**, use Chrome ou Safari para melhor compatibilidade

---

## 💡 Próximos Passos (Melhorias Futuras)

Se você quiser melhorar o sistema no futuro, considere:

- 🔄 Sincronização entre dispositivos (usando Supabase)
- 📧 Sistema de recuperação de senha
- 🔐 Criptografia mais forte (bcrypt)
- 👥 Gestão de usuários (adicionar/remover via painel)
- 📊 Histórico de acessos
- 🔔 Notificações de login

---

## 📞 Suporte

Se encontrar algum problema, verifique:
1. ✅ Está usando a versão mais recente do navegador
2. ✅ JavaScript está habilitado
3. ✅ Não está em modo anônimo/privado (localStorage não funciona)
4. ✅ Tem espaço disponível no armazenamento do navegador

---

**Sistema criado em:** 26/01/2026
**Última atualização:** 26/01/2026
