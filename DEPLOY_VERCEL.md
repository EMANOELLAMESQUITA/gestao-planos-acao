# 🚀 Como Publicar no Vercel

## Método 1: Deploy Automático via GitHub (Recomendado)

### Passo 1: Preparar o Repositório Git

1. **Commitar todas as alterações:**
```bash
git add .
git commit -m "Preparar para deploy no Vercel"
```

2. **Criar repositório no GitHub:**
   - Acesse: https://github.com/new
   - Nome do repositório: `sistema-planos-acao` (ou o nome que preferir)
   - Deixe como **Público** ou **Privado**
   - Clique em **"Create repository"**

3. **Enviar código para o GitHub:**
```bash
git remote add origin https://github.com/SEU-USUARIO/sistema-planos-acao.git
git branch -M main
git push -u origin main
```

### Passo 2: Deploy no Vercel

1. **Acesse o Vercel:**
   - Vá em: https://vercel.com
   - Clique em **"Sign Up"** (se não tiver conta) ou **"Login"**
   - **Use sua conta do GitHub** para fazer login

2. **Importar Projeto:**
   - Clique em **"Add New Project"**
   - Selecione **"Import Git Repository"**
   - Escolha o repositório `sistema-planos-acao`
   - Clique em **"Import"**

3. **Configurar o Deploy:**
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Deploy:**
   - Clique em **"Deploy"**
   - Aguarde 2-3 minutos
   - ✅ Seu site estará online!

### Passo 3: Acessar o Site

Após o deploy, você receberá um link como:
```
https://sistema-planos-acao.vercel.app
```

✅ Pronto! Seu aplicativo está online e acessível de qualquer dispositivo!

---

## Método 2: Deploy via Vercel CLI

### Passo 1: Instalar o Vercel CLI

```bash
npm install -g vercel
```

### Passo 2: Fazer Login

```bash
vercel login
```

### Passo 3: Deploy

```bash
vercel --prod
```

---

## 🔄 Atualizações Automáticas

Com o método do GitHub:
- Toda vez que você fizer `git push`, o Vercel atualiza automaticamente
- Não precisa fazer deploy manual novamente
- Deploy automático em 1-2 minutos

---

## 📱 Testar em Dispositivos

Depois do deploy, teste em:
- ✅ Computador (Chrome, Firefox, Edge, Safari)
- ✅ Celular Android (Chrome)
- ✅ iPhone/iPad (Safari)
- ✅ Tablet

**O link funciona em todos os dispositivos!**

---

## ⚙️ Configurações do Vercel

Arquivos criados para otimizar o deploy:

### 1. `vercel.json`
- Configuração de rotas (SPA)
- Cache de assets
- Headers de segurança

### 2. `package.json`
- Scripts de build
- Dependências otimizadas

---

## 🔒 Dados do Login

**IMPORTANTE:** O sistema usa localStorage, então:
- ✅ Cada dispositivo armazena seus próprios dados
- ✅ Dados ficam salvos no navegador do usuário
- ⚠️ Não há sincronização automática entre dispositivos
- ✅ Para acessar em vários dispositivos, crie a mesma conta em cada um

---

## 🐛 Problemas Comuns

### Erro: "Build failed"
**Solução:**
```bash
# Teste o build localmente primeiro
npm run build

# Se funcionar localmente, faça commit e push novamente
git add .
git commit -m "Fix build"
git push
```

### Erro: "Module not found"
**Solução:**
```bash
# Reinstale as dependências
rm -rf node_modules package-lock.json
npm install
npm run build

# Se funcionar, faça commit
git add package-lock.json
git commit -m "Update dependencies"
git push
```

### Site não carrega as rotas
**Solução:**
- ✅ O arquivo `vercel.json` já está configurado
- Se o problema persistir, verifique se o arquivo existe

---

## 📊 Monitoramento

No painel do Vercel, você pode ver:
- 📈 Número de acessos
- 🌍 De onde as pessoas acessam
- ⚡ Performance do site
- 🐛 Erros e logs

---

## 💡 Dicas

1. **Domínio Personalizado** (Opcional):
   - No Vercel, vá em "Settings" > "Domains"
   - Adicione seu próprio domínio (ex: `meusistema.com.br`)

2. **Variáveis de Ambiente** (Futuro):
   - Se conectar ao Supabase futuramente
   - Configure as chaves em "Settings" > "Environment Variables"

3. **Analytics**:
   - Ative o Vercel Analytics para ver estatísticas
   - Grátis para projetos pessoais

4. **Preview Deployments**:
   - Cada branch do Git gera um preview automático
   - Teste mudanças antes de colocar em produção

---

## 🎯 Checklist Final

Antes de fazer o deploy, verifique:

- [ ] Testei o login localmente
- [ ] Criei e testei uma conta de gestor
- [ ] Testei logout e login novamente
- [ ] O build funciona (`npm run build`)
- [ ] Commitei todas as alterações no Git
- [ ] Enviei para o GitHub (`git push`)
- [ ] Importei o projeto no Vercel
- [ ] Deploy concluído com sucesso
- [ ] Testei o link do Vercel
- [ ] Testei em dispositivos diferentes

---

## 📞 Links Úteis

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Documentação Vercel**: https://vercel.com/docs
- **Status do Vercel**: https://vercel-status.com

---

## ✅ Resultado Final

Depois do deploy, você terá:

🌐 **URL pública**: `https://seu-projeto.vercel.app`
📱 **Acesso universal**: Funciona em qualquer dispositivo
🔄 **Atualizações automáticas**: Push no Git = deploy automático
🚀 **Performance**: CDN global super rápido
🆓 **Grátis**: Plano hobby gratuito do Vercel

---

**Deploy criado em:** 26/01/2026
**Plataforma:** Vercel
**Framework:** Vite + React + TypeScript
