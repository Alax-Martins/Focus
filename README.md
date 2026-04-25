# 🎯 Focus - Sistema de Organização Inteligente

Sistema completo de organização e planejamento para pessoas com TDAH, inspirado na plataforma Estudei. A aplicação permite planejar tarefas, estudos e objetivos, com análise automática de documentos, geração de cronogramas, flashcards, gamificação e muito mais.

## 📋 Visão Geral

O Focus é uma aplicação web full-stack que ajuda usuários a:
- Planejar tarefas e objetivos de forma hierárquica (macroprocessos a microtarefas)
- Analisar documentos (editais, listas) e gerar cronogramas automáticos
- Criar e revisar flashcards para estudos
- Acompanhar progresso com dashboards visuais e relatórios
- Ganhar experiência e medalhas através de gamificação
- Colaborar com outros usuários em objetivos compartilhados
- Integrar com Google Calendar e Outlook

## 🛠 Tecnologias Utilizadas

### Front-end
- **React 18** - Biblioteca JavaScript para interfaces
- **Vite** - Build tool e dev server
- **React Router** - Roteamento
- **Chart.js** - Gráficos e visualizações
- **Axios** - Cliente HTTP
- **React Hot Toast** - Notificações

### Back-end
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **SQLite** - Banco de dados
- **JWT** - Autenticação
- **Bcrypt** - Hash de senhas
- **Multer** - Upload de arquivos
- **PDF Parse** - Análise de PDFs
- **Mammoth** - Análise de documentos Word

## 📁 Estrutura de Pastas

```
Focus/
├── back-end/
│   ├── controllers/        # Controladores das rotas
│   ├── database/          # Configuração do banco de dados
│   ├── middleware/        # Middlewares (autenticação, etc)
│   ├── routes/            # Definição das rotas da API
│   ├── services/          # Lógica de negócio
│   └── utils/            # Utilitários e helpers
├── front-end/
│   ├── src/
│   │   ├── components/    # Componentes React reutilizáveis
│   │   ├── contexts/      # Contextos (Auth, Theme)
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── App.jsx        # Componente principal
│   │   └── main.jsx       # Entry point
│   ├── dist/              # Build de produção
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── database/              # Arquivo SQLite
├── uploads/               # Arquivos enviados pelos usuários
├── server.js              # Servidor Express principal
├── package.json
└── README.md
```

## 🚀 Como Instalar

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### Passo a Passo

1. **Clone ou navegue até o diretório do projeto**
   ```bash
   cd Focus
   ```

2. **Instale as dependências do back-end**
   ```bash
   npm install
   ```

3. **Instale as dependências do front-end**
   ```bash
   cd front-end
   npm install
   cd ..
   ```

   Ou use o script automatizado:
   ```bash
   npm run install-all
   ```

4. **Configure as variáveis de ambiente (opcional)**
   Crie um arquivo `.env` na raiz do projeto:
   ```env
   PORT=3001
   JWT_SECRET=your-secret-key-change-in-production
   NODE_ENV=development
   ```

## 🏃 Como Rodar

### Desenvolvimento

1. **Build do front-end**
   ```bash
   cd front-end
   npm run build
   cd ..
   ```

2. **Inicie o servidor**
   ```bash
   npm run dev
   ```

   Ou:
   ```bash
   node server.js
   ```

3. **Acesse a aplicação**
   - Abra seu navegador em: `http://localhost:3001`
   - A aplicação roda em uma única porta (3001 por padrão)

4. **Conflito de Portas**
   -identificar porta ultilizada
   netstat -ano | findstr :PORTA
   fechar porta
   taskkill /PID 1234 /F

### Produção

1. **Build do front-end**
   ```bash
   cd front-end
   npm run build
   cd ..
   ```

2. **Inicie o servidor**
   ```bash
   npm start
   ```

   Ou:
   ```bash
   NODE_ENV=production node server.js
   ```

## 📱 Como Usar o App

### Primeiro Acesso

1. **Criar Conta**
   - Acesse `/register`
   - Preencha nome, email e senha
   - Clique em "Criar Conta"

2. **Login**
   - Acesse `/login`
   - Informe email e senha
   - Clique em "Entrar"

### Funcionalidades Principais

#### 🎯 Objetivos
- Crie objetivos (estudos, trabalho, habilidades, etc.)
- Defina data alvo e tipo
- Acompanhe progresso em tempo real

#### ✅ Tarefas
- Crie tarefas relacionadas a objetivos
- Organize por prioridade (alta, média, baixa)
- Marque como concluídas para ganhar XP

#### 📅 Cronograma
- Crie eventos no calendário
- Gere cronograma automático a partir de objetivos
- Configure eventos recorrentes

#### 🎴 Flashcards
- Crie cards de estudo
- Revise cards pendentes
- Sistema de repetição espaçada automático

#### 📄 Documentos
- Envie PDFs, Word ou arquivos de texto
- O sistema analisa e extrai tarefas automaticamente
- Gere cronogramas a partir dos documentos

#### 📊 Dashboard
- Visualize estatísticas e progresso
- Gráficos de produtividade
- Atividade recente

#### 🎮 Gamificação
- Ganhe XP completando tarefas
- Suba de nível
- Mantenha sequências de dias
- Desbloqueie medalhas

#### 👥 Colaboração
- Convide usuários para objetivos
- Trabalhe em equipe
- Acompanhe progresso compartilhado

## 🔌 Endpoints da API REST

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verificar token

### Usuários
- `GET /api/users/profile` - Obter perfil
- `PUT /api/users/profile` - Atualizar perfil

### Objetivos
- `GET /api/objectives` - Listar objetivos
- `POST /api/objectives` - Criar objetivo
- `GET /api/objectives/:id` - Obter objetivo
- `PUT /api/objectives/:id` - Atualizar objetivo
- `DELETE /api/objectives/:id` - Excluir objetivo

### Tarefas
- `GET /api/tasks` - Listar tarefas
- `POST /api/tasks` - Criar tarefa
- `GET /api/tasks/:id` - Obter tarefa
- `PUT /api/tasks/:id` - Atualizar tarefa
- `DELETE /api/tasks/:id` - Excluir tarefa

### Cronograma
- `GET /api/schedules` - Listar eventos
- `POST /api/schedules` - Criar evento
- `POST /api/schedules/generate` - Gerar cronograma automático
- `PUT /api/schedules/:id` - Atualizar evento
- `DELETE /api/schedules/:id` - Excluir evento

### Flashcards
- `GET /api/flashcards` - Listar flashcards
- `POST /api/flashcards` - Criar flashcard
- `POST /api/flashcards/:id/review` - Revisar flashcard
- `PUT /api/flashcards/:id` - Atualizar flashcard
- `DELETE /api/flashcards/:id` - Excluir flashcard

### Documentos
- `GET /api/documents` - Listar documentos
- `POST /api/documents/upload` - Enviar documento
- `POST /api/documents/:id/analyze` - Analisar documento
- `DELETE /api/documents/:id` - Excluir documento

### Gamificação
- `GET /api/gamification` - Obter dados de gamificação
- `POST /api/gamification/streak` - Atualizar sequência

### Colaboração
- `POST /api/collaboration/invite` - Convidar usuário
- `GET /api/collaboration/objectives/:objective_id/collaborators` - Listar colaboradores
- `DELETE /api/collaboration/objectives/:objective_id/collaborators/:user_id` - Remover colaborador
- `GET /api/collaboration/shared` - Objetivos compartilhados

### Calendário
- `POST /api/calendar/google/connect` - Conectar Google Calendar
- `POST /api/calendar/outlook/connect` - Conectar Outlook
- `POST /api/calendar/sync` - Sincronizar evento
- `GET /api/calendar/integrations` - Listar integrações

### Notificações
- `GET /api/notifications` - Listar notificações
- `PUT /api/notifications/:id/read` - Marcar como lida
- `PUT /api/notifications/read-all` - Marcar todas como lidas
- `DELETE /api/notifications/:id` - Excluir notificação

### Analytics
- `GET /api/analytics/dashboard` - Dados do dashboard
- `GET /api/analytics/report` - Relatório de progresso

## ⚙️ Configuração de Integrações Externas

### Google Calendar

1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto
3. Ative a API do Google Calendar
4. Crie credenciais OAuth 2.0
5. Configure no arquivo `.env`:
   ```env
   GOOGLE_CLIENT_ID=seu-client-id
   GOOGLE_CLIENT_SECRET=seu-client-secret
   ```

### Outlook Calendar

1. Acesse [Azure Portal](https://portal.azure.com/)
2. Registre uma nova aplicação
3. Configure permissões para Microsoft Graph
4. Configure no arquivo `.env`:
   ```env
   OUTLOOK_CLIENT_ID=seu-client-id
   OUTLOOK_CLIENT_SECRET=seu-client-secret
   ```

## 🐛 Problemas Comuns e Soluções

### Erro: "Cannot find module"
**Solução:** Execute `npm install` na raiz e em `front-end/`

### Erro: "Port already in use"
**Solução:** Altere a porta no arquivo `.env` ou `server.js`

### Erro: "Database locked"
**Solução:** Certifique-se de que não há outra instância do servidor rodando

### Front-end não carrega
**Solução:** Execute `npm run build` dentro de `front-end/`

### Erro de autenticação
**Solução:** Limpe o localStorage e faça login novamente

## 🎨 Modo Escuro e Acessibilidade

- **Modo Escuro:** Clique no ícone de lua/sol no header
- **Tamanho da Fonte:** Configure no perfil (Pequeno, Médio, Grande)
- **Contraste:** Configure no perfil (Normal, Alto)
- **Espaçamento:** Configure no perfil (Normal, Grande)

## 📦 Build Final

Para gerar o build de produção:

```bash
# Build do front-end
cd front-end
npm run build
cd ..

# O servidor já serve os arquivos estáticos automaticamente
npm start
```

## 🔒 Segurança

- Senhas são hasheadas com bcrypt
- Tokens JWT para autenticação
- Validação de dados no servidor
- Proteção contra SQL injection (usando prepared statements)

## 📝 Notas de Desenvolvimento

- O banco de dados SQLite é criado automaticamente na primeira execução
- Arquivos enviados são salvos em `uploads/`
- Logs são exibidos no console
- Em desenvolvimento, erros detalhados são retornados

## 🤝 Contribuindo

Este é um projeto completo e funcional. Sinta-se livre para:
- Adicionar novas funcionalidades
- Melhorar a UI/UX
- Otimizar performance
- Adicionar testes

---

**Desenvolvido com ❤️ para ajudar pessoas com TDAH a se organizarem melhor**

