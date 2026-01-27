# Documentação: Análise Crítica por Setor no Relatório PDF

## 📋 Resumo das Alterações

Este documento descreve as melhorias implementadas na geração de relatórios PDF do sistema de gestão de plano de ação, especificamente na seção **"Análise Crítica por Setor"**.

---

## 🎯 Objetivo

Garantir que os nomes dos setores sejam exibidos corretamente no PDF, sem caracteres corrompidos, símbolos inválidos ou problemas de codificação.

---

## ✅ Regras Implementadas

### 1. **Função de Normalização de Texto (`normalizePdfText`)**

Criada uma função dedicada para normalizar todo o texto que será exibido no PDF:

```typescript
function normalizePdfText(text: string): string
```

**Funcionalidades:**
- Remove caracteres de controle (códigos 0x00 a 0x1F e 0x7F a 0x9F)
- Remove BOM (Byte Order Mark) e caracteres inválidos Unicode
- Normaliza para composição canônica Unicode (NFC)
- Preserva corretamente acentuação portuguesa (á, é, í, ó, ú, ã, õ, ç, etc.)
- Remove espaços extras

---

### 2. **Formato Obrigatório dos Títulos de Setor**

Todos os setores são exibidos com o formato padrão:

```
ANÁLISE CRÍTICA – [NOME DO SETOR EM MAIÚSCULAS]
```

**Exemplos:**
- ✅ `ANÁLISE CRÍTICA – LIDERANÇA`
- ✅ `ANÁLISE CRÍTICA – QUALIDADE`
- ✅ `ANÁLISE CRÍTICA – FINANCEIRO`
- ✅ `ANÁLISE CRÍTICA – TI`

---

### 3. **Exibição de Todos os Setores**

O relatório agora exibe **TODOS os setores que possuem ações cadastradas**, independentemente de terem análise crítica registrada ou não.

**Comportamento:**
- **Setor COM análise:** Exibe o texto da análise normalizado
- **Setor SEM análise:** Exibe a mensagem padrão:
  > "Não há análise crítica registrada para este setor no período avaliado."

---

### 4. **Estrutura da Análise Crítica**

Cada setor segue a estrutura:

```
ANÁLISE CRÍTICA – [NOME DO SETOR]

[Texto da análise ou mensagem padrão]
```

**Formato sugerido para análises preenchidas:**

```
ANÁLISE CRÍTICA – LIDERANÇA

Pontos Fortes:
- Texto descritivo claro, institucional e objetivo.

Pontos de Melhoria:
- Texto descritivo claro, institucional e orientado à melhoria contínua.
```

---

### 5. **Normalização Completa do PDF**

A função `normalizePdfText` é aplicada em **todos os textos do relatório**:

- ✅ Nomes de setores (em todas as seções)
- ✅ Títulos de ações
- ✅ Descrições (Por quê?)
- ✅ Metodologia (Como?)
- ✅ Responsáveis
- ✅ Indicadores
- ✅ Evidências (nomes, descrições e URLs)
- ✅ Análises críticas

---

## 🛠️ Implementação Técnica

### Locais de Aplicação no Código

A função `normalizePdfText` foi aplicada nos seguintes pontos do arquivo `src/lib/pdfGenerator.ts`:

1. **Seção 2.3 - Ações por Setor:**
   - Normalização dos nomes de setores ao contar ações
   - Normalização dos labels de setores nos gráficos e tabelas

2. **Seção 2.3 - Análise Crítica por Setor:**
   - Normalização dos nomes de setores nos títulos
   - Normalização do texto das análises críticas
   - Exibição de todos os setores (com ou sem análise)

3. **Seção 3 - Timeline:**
   - Normalização de títulos de ações
   - Normalização de nomes de setores e responsáveis

4. **Seção 4.1 - Plano de Ação Geral (Tabela):**
   - Normalização de todos os campos textuais da tabela

5. **Seção 4.2 - Plano de Ação Detalhado:**
   - Normalização de títulos, setores, descrições, metodologia
   - Normalização de responsáveis e indicadores
   - Normalização de evidências

---

## 🔒 Garantias de Codificação

### Problemas Resolvidos:

- ❌ **Antes:** `%Ï� �L�i�d�e�r�a�n�ç�a�`
- ✅ **Depois:** `LIDERANÇA`

- ❌ **Antes:** `Q�u�a�l�i�d�a�d�e�`
- ✅ **Depois:** `QUALIDADE`

- ❌ **Antes:** Setores sem análise não apareciam no relatório
- ✅ **Depois:** Todos os setores são exibidos com mensagem padrão quando sem análise

---

## 📊 Layout da Seção de Análise Crítica

```
┌─────────────────────────────────────────────────────────────┐
│  ANÁLISE CRÍTICA POR SETOR                                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ ANÁLISE CRÍTICA – LIDERANÇA                         │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                               │
│  Pontos Fortes:                                              │
│  - Gestão estratégica eficiente e alinhada aos objetivos.   │
│                                                               │
│  Pontos de Melhoria:                                         │
│  - Ampliar canais de comunicação com as equipes.            │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │ ANÁLISE CRÍTICA – QUALIDADE                         │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                               │
│  Não há análise crítica registrada para este setor no        │
│  período avaliado.                                           │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Estilização Visual

- **Cor de destaque:** Verde (#10b981) para títulos e destaques
- **Fundo dos títulos:** Verde claro (#f0fdf4)
- **Tipografia:** Helvetica Bold para títulos, Normal para conteúdo
- **Espaçamento:** Adequado entre setores para facilitar leitura
- **Paginação:** Quebra automática de página quando necessário

---

## 🧪 Como Testar

1. **Criar setores com nomes acentuados:**
   - Liderança
   - Operação
   - Qualidade
   - Tecnologia da Informação

2. **Cadastrar análises críticas:**
   - Alguns setores COM análise preenchida
   - Alguns setores SEM análise

3. **Gerar relatório PDF:**
   - Acessar "Relatórios" no menu
   - Selecionar opções de inclusão
   - Clicar em "Gerar Relatório PDF"

4. **Verificar no PDF:**
   - ✅ Nomes de setores em MAIÚSCULAS sem símbolos
   - ✅ Formato: "ANÁLISE CRÍTICA – [SETOR]"
   - ✅ Todos os setores aparecem (com ou sem análise)
   - ✅ Acentuação correta preservada
   - ✅ Mensagem padrão para setores sem análise

---

## 📝 Manutenção Futura

### Adicionando Novos Campos ao PDF:

Sempre que adicionar novos campos de texto ao PDF, lembre-se de aplicar a normalização:

```typescript
// ✅ CORRETO
doc.text(normalizePdfText(action.newField), x, y)

// ❌ INCORRETO
doc.text(action.newField, x, y)
```

### Atualizando a Estrutura de Análise:

Se a estrutura da análise crítica for modificada, mantenha:
1. O formato do título: `ANÁLISE CRÍTICA – [SETOR]`
2. A normalização de todo texto exibido
3. A mensagem padrão para setores sem análise

---

## 🎓 Conhecimento Técnico

### Unicode Normalization (NFC)

A normalização Unicode garante que caracteres compostos (como "á") sejam representados de forma consistente:

- **NFD:** Decompõe "á" em "a" + acento
- **NFC:** Compõe "á" como um único caractere

O PDF utiliza NFC para garantir compatibilidade máxima.

### Codificação de Caracteres

O jsPDF utiliza codificação interna que pode não suportar todos os caracteres Unicode. A função `normalizePdfText` garante compatibilidade com:
- ASCII padrão
- Caracteres latinos com acentos (ISO-8859-1 / Latin-1)
- Remoção de caracteres problemáticos

---

## ✨ Benefícios das Mudanças

1. **✅ Legibilidade:** Nomes de setores claros e profissionais
2. **✅ Consistência:** Formato padronizado em todo o relatório
3. **✅ Completude:** Todos os setores são exibidos
4. **✅ Confiabilidade:** Sem erros de codificação
5. **✅ Profissionalismo:** Apresentação institucional adequada

---

## 🔄 Histórico de Versões

- **v1.0 (2026-01-27):** Implementação inicial das regras de normalização
  - Criação da função `normalizePdfText`
  - Aplicação em todos os textos do PDF
  - Garantia de exibição de todos os setores
  - Formato obrigatório: "ANÁLISE CRÍTICA – [SETOR]"

---

## 📞 Suporte

Para dúvidas ou problemas relacionados à geração de PDF:
1. Verificar se o campo `analysis` do setor está preenchido corretamente
2. Verificar se há caracteres especiais inválidos no texto original
3. Consultar os logs do navegador (Console) durante a geração do PDF
4. Revisar o arquivo `/workspace/src/lib/pdfGenerator.ts`

---

**Documento gerado em:** 27/01/2026
**Versão do Sistema:** 1.0
**Última atualização:** 27/01/2026
