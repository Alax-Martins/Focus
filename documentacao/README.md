# 📚 Documentação Completa do Projeto Focus

Esta documentação detalha cada pasta, arquivo e funcionalidade do projeto Focus, um sistema de organização inteligente para pessoas com TDAH.

---

## 📋 Índice

1. [Visão Geral do Projeto](#visão-geral-do-projeto)
2. [Estrutura de Pastas](#estrutura-de-pastas)
3. [Back-end](#back-end)
   - [Controllers](#controllers)
   - [Services](#services)
   - [Routes](#routes)
   - [Database](#database)
   - [Middleware](#middleware)
   - [Utils](#utils)
4. [Front-end](#front-end)
   - [Pages](#pages)
   - [Components](#components)
   - [Contexts](#contexts)
   - [Configurações](#configurações)
5. [Database](#database-detalhado)
6. [Arquivos de Configuração](#arquivos-de-configuração)
7. [Como Funciona](#como-funciona)

---

## Visão Geral do Projeto

O Focus é uma aplicação web full-stack desenvolvida para ajudar pessoas com TDAH a se organizarem melhor. O projeto utiliza:

- **Back-end**: Node.js com Express
- **Front-end**: React 18 com Vite
- **Banco de Dados**: SQLite
- **Autenticação**: JWT (JSON Web Tokens)

---

## Estrutura de Pastas

```
Focus/
├── back-end/              # Código do servidor
│   ├── controllers/       # Controladores das rotas da API
│   ├── services/          # Lógica de negócio
│   ├── routes/            # Definição das rotas HTTP
│   ├── database/          # Configuração e helpers do banco de dados
│   ├── middleware/        # Middlewares (autenticação, etc)
│   └── utils/             # Utilitários e helpers
├── front-end/             # Código do cliente
│   ├── src/
│   │   ├── pages/         # Páginas da aplicação
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── contexts/      # Contextos React (Auth, Theme)
│   │   ├── App.jsx        # Componente principal
│   │   └── main.jsx       # Ponto de entrada
│   ├── dist/              # Build de produção
│   └── index.html         # HTML base
├── database/              # Arquivo SQLite (focus.db)
├── uploads/               # Arquivos enviados (documentos, avatares)
├── documentacao/          # Esta pasta de documentação
├── server.js              # Servidor Express principal
└── package.json           # Dependências do projeto
```

---

## Back-end

### Controllers

Os controllers são responsáveis por receber as requisições HTTP, validar dados e chamar os services apropriados.

#### `auth.controller.js`
**Função**: Controla a autenticação de usuários

- **`register`**: Cria uma nova conta de usuário
  - Valida email, senha e nome
  - Chama `authService.registerUser`
  - Retorna token JWT e dados do usuário

- **`login`**: Autentica um usuário existente
  - Valida email e senha
  - Chama `authService.loginUser`
  - Retorna token JWT e dados do usuário

- **`verify`**: Verifica se um token JWT é válido
  - Busca perfil completo do usuário no banco
  - Retorna dados atualizados do usuário (incluindo avatar)

#### `user.controller.js`
**Função**: Gerencia operações relacionadas ao perfil do usuário

- **`getProfile`**: Retorna o perfil completo do usuário autenticado
  - Inclui dados de gamificação

- **`updateProfile`**: Atualiza informações do perfil
  - Campos: name, theme, font_size, contrast, spacing

- **`uploadAvatar`**: Faz upload de foto de perfil
  - Valida tipo e tamanho do arquivo (max 5MB)
  - Salva em `uploads/avatars/`
  - Atualiza campo `avatar` no banco de dados

#### `task.controller.js`
**Função**: Gerencia tarefas

- CRUD completo de tarefas
- Relacionamento com objetivos e tarefas pai

#### `objective.controller.js`
**Função**: Gerencia objetivos

- CRUD completo de objetivos
- Cálculo de progresso

#### `document.controller.js`
**Função**: Gerencia upload e análise de documentos

- **`uploadDocument`**: Faz upload de PDFs, Word ou texto
  - Extrai texto automaticamente
  - Analisa e extrai tarefas

#### `schedule.controller.js`
**Função**: Gerencia cronogramas e eventos

- Criação de eventos
- Eventos recorrentes
- Geração automática de cronogramas

#### `flashcard.controller.js`
**Função**: Gerencia flashcards de estudo

- CRUD de flashcards
- Sistema de revisão espaçada

#### `gamification.controller.js`
**Função**: Gerencia sistema de gamificação

- Níveis, XP, pontos
- Sequências (streaks)
- Medalhas e conquistas

#### `collaboration.controller.js`
**Função**: Gerencia colaboração entre usuários

- Convites para objetivos compartilhados
- Listagem de colaboradores

#### `calendar.controller.js`
**Função**: Gerencia integrações de calendário

- Conexão com Google Calendar
- Conexão com Outlook
- Sincronização de eventos

#### `notification.controller.js`
**Função**: Gerencia notificações

- Criação e listagem
- Marcar como lida
- Exclusão

#### `analytics.controller.js`
**Função**: Fornece dados analíticos

- Dados do dashboard
- Relatórios de progresso

---

### Services

Os services contêm a lógica de negócio e interação com o banco de dados.

#### `auth.service.js`
**Função**: Lógica de autenticação

- **`registerUser`**: 
  - Valida se email já existe
  - Criptografa senha com bcrypt
  - Cria usuário no banco
  - Inicializa gamificação
  - Gera token JWT

- **`loginUser`**:
  - Verifica credenciais
  - Compara senha com hash
  - Gera token JWT
  - Retorna dados do usuário (sem senha)

- **`verifyToken`**: Valida token JWT

#### `user.service.js`
**Função**: Lógica de gerenciamento de usuários

- **`getUserProfile`**: Busca perfil com dados de gamificação
- **`updateUserProfile`**: Atualiza campos permitidos
- **`uploadAvatar`**: 
  - Valida arquivo (tipo e tamanho)
  - Salva em `uploads/avatars/`
  - Remove avatar antigo se existir
  - Atualiza banco de dados

#### `task.service.js`
**Função**: Lógica de tarefas

- CRUD completo
- Cálculo de XP ao completar
- Hierarquia (tarefas pai/filho)

#### `objective.service.js`
**Função**: Lógica de objetivos

- CRUD completo
- Cálculo de progresso baseado em tarefas

#### `document.service.js`
**Função**: Lógica de documentos

- **`saveDocument`**: Salva arquivo em `uploads/`
- **`analyzeDocument`**: Extrai tarefas do texto

#### `flashcard.service.js`
**Função**: Lógica de flashcards

- Sistema de repetição espaçada
- Cálculo de próxima revisão

#### `gamification.service.js`
**Função**: Lógica de gamificação

- Cálculo de nível baseado em XP
- Atualização de streak
- Desbloqueio de medalhas

#### `analytics.service.js`
**Função**: Lógica de análises

- Agregação de dados
- Cálculo de estatísticas

---

### Routes

As rotas definem os endpoints da API REST.

#### `auth.routes.js`
- `POST /api/auth/register` - Criar conta
- `POST /api/auth/login` - Fazer login
- `GET /api/auth/verify` - Verificar token

#### `user.routes.js`
- `GET /api/users/profile` - Obter perfil
- `PUT /api/users/profile` - Atualizar perfil
- `POST /api/users/profile/avatar` - Upload de avatar

#### `task.routes.js`
- `GET /api/tasks` - Listar tarefas
- `POST /api/tasks` - Criar tarefa
- `GET /api/tasks/:id` - Obter tarefa
- `PUT /api/tasks/:id` - Atualizar tarefa
- `DELETE /api/tasks/:id` - Excluir tarefa

#### `objective.routes.js`
- `GET /api/objectives` - Listar objetivos
- `POST /api/objectives` - Criar objetivo
- `GET /api/objectives/:id` - Obter objetivo
- `PUT /api/objectives/:id` - Atualizar objetivo
- `DELETE /api/objectives/:id` - Excluir objetivo

#### Outras rotas seguem o mesmo padrão REST

---

### Database

#### `database.js`
**Função**: Configuração e inicialização do banco SQLite

- **`getDb()`**: Retorna instância do banco de dados
- **`initDatabase()`**: Cria todas as tabelas se não existirem:
  - `users` - Usuários do sistema
  - `objectives` - Objetivos dos usuários
  - `tasks` - Tarefas relacionadas a objetivos
  - `documents` - Documentos enviados
  - `schedules` - Eventos do cronograma
  - `flashcards` - Cards de estudo
  - `gamification` - Dados de gamificação
  - `collaborations` - Colaborações entre usuários
  - `calendar_integrations` - Integrações de calendário
  - `notifications` - Notificações
  - `progress_logs` - Logs de progresso

#### `db-helpers.js`
**Função**: Funções auxiliares para operações no banco

---

### Middleware

#### `auth.middleware.js`
**Função**: Autenticação e autorização

- **`authenticateToken`**: 
  - Extrai token do header Authorization
  - Verifica token JWT
  - Adiciona `req.user` com dados do token
  - Retorna 401 se inválido

---

### Utils

#### `errorHandler.js`
**Função**: Tratamento centralizado de erros

- Classe `AppError` para erros personalizados
- Middleware de tratamento de erros

#### `logger.js`
**Função**: Sistema de logging (se implementado)

---

## Front-end

### Pages

As páginas são os componentes principais que representam diferentes rotas da aplicação.

#### `Login.jsx` / `Register.jsx`
**Função**: Autenticação

- Formulário de login/registro
- Validação de campos
- Integração com `AuthContext`
- **Recursos**:
  - Ícone de olho para alternar visibilidade da senha
  - Mensagens de erro
  - Redirecionamento após autenticação

#### `Dashboard.jsx`
**Função**: Página inicial após login

- Visão geral de objetivos e tarefas
- Gráficos de progresso
- Estatísticas resumidas
- Atividade recente

#### `Objectives.jsx`
**Função**: Gerenciamento de objetivos

- Listar objetivos
- Criar novo objetivo
- Editar objetivo existente
- Excluir objetivo
- Visualizar progresso

#### `Tasks.jsx`
**Função**: Gerenciamento de tarefas

- Listar tarefas (filtradas por objetivo)
- Criar tarefa
- Editar tarefa
- Marcar como concluída
- Organizar por prioridade

#### `Schedule.jsx`
**Função**: Visualização e gerenciamento de cronograma

- Calendário mensal
- Criar eventos
- Editar eventos
- Eventos recorrentes
- Gerar cronograma automático

#### `Flashcards.jsx`
**Função**: Sistema de estudo com flashcards

- Criar flashcard
- Revisar flashcards pendentes
- Sistema de repetição espaçada
- Estatísticas de revisão

#### `Documents.jsx`
**Função**: Upload e análise de documentos

- Upload de PDF, Word ou texto
- Listar documentos
- Análise automática
- Extração de tarefas

#### `Profile.jsx`
**Função**: Configurações do perfil

- Editar nome
- Configurar tema
- Configurar tamanho da fonte
- Configurar contraste
- Configurar espaçamento
- Visualizar dados de gamificação

---

### Components

Componentes reutilizáveis usados em várias páginas.

#### `Layout.jsx`
**Função**: Layout principal da aplicação

- Inclui Header e Sidebar
- Renderiza children (páginas)
- Aplica tema

#### `Header.jsx`
**Função**: Cabeçalho da aplicação

- Toggle de tema (claro/escuro)
- **Foto de perfil** (clicável para alterar)
- Nome do usuário
- Botão de logout
- **Recursos**:
  - Upload de avatar ao clicar
  - Placeholder com iniciais se sem foto
  - Indicador de upload

#### `Sidebar.jsx`
**Função**: Menu lateral de navegação

- Links para todas as páginas
- Ícones para cada seção
- Destaque na página atual

#### `PrivateRoute.jsx`
**Função**: Proteção de rotas

- Verifica se usuário está autenticado
- Redireciona para login se não autenticado
- Renderiza componente se autenticado

---

### Contexts

Contextos React para gerenciamento de estado global.

#### `AuthContext.jsx`
**Função**: Gerenciamento de autenticação

- Estado do usuário logado
- Funções:
  - `login(email, password)`
  - `register(email, password, name)`
  - `logout()`
  - `refreshUser()` - Atualiza dados do usuário
- Armazena token no localStorage
- Configura header Authorization do axios

#### `ThemeContext.jsx`
**Função**: Gerenciamento de tema

- Estado do tema (light/dark)
- Função `toggleTheme()`
- Aplica classes CSS apropriadas

---

### Configurações

#### `App.jsx`
**Função**: Componente raiz da aplicação

- Configura rotas
- Providers de contexto
- Roteamento com React Router

#### `main.jsx`
**Função**: Ponto de entrada

- Renderiza App no DOM
- Im
 estilos globais

#### `vite.config.js`
**Função**: Configuração do Vite

- Build tool
- Dev server
- Proxy para API

---

## Database Detalhado

### Tabela `users`
Armazena dados dos usuários.

**Campos**:
- `id` (PRIMARY KEY) - ID único
- `email` (UNIQUE) - Email do usuário
- `password` - Senha criptografada (bcrypt)
- `name` - Nome do usuário
- `avatar` - Caminho relativo da foto de perfil
- `theme` - Tema preferido (light/dark)
- `font_size` - Tamanho da fonte (small/medium/large)
- `contrast` - Contraste (normal/high)
- `spacing` - Espaçamento (normal/large)
- `created_at` - Data de criação
- `updated_at` - Data de atualização

### Tabela `objectives`
Armazena objetivos dos usuários.

**Campos**:
- `id` (PRIMARY KEY)
- `user_id` (FOREIGN KEY) - Referência ao usuário
- `title` - Título do objetivo
- `description` - Descrição
- `type` - Tipo (estudo, trabalho, etc)
- `status` - Status (active, completed, paused)
- `progress` - Progresso (0-100)
- `target_date` - Data alvo
- `created_at`, `updated_at`

### Tabela `tasks`
Armazena tarefas relacionadas a objetivos.

**Campos**:
- `id` (PRIMARY KEY)
- `user_id` (FOREIGN KEY)
- `objective_id` (FOREIGN KEY, nullable)
- `parent_task_id` (FOREIGN KEY, nullable) - Para hierarquia
- `title` - Título da tarefa
- `description` - Descrição
- `status` - Status (pending, in_progress, completed)
- `priority` - Prioridade (low, medium, high)
- `estimated_time` - Tempo estimado (minutos)
- `actual_time` - Tempo real (minutos)
- `due_date` - Data de vencimento
- `completed_at` - Data de conclusão
- `order_index` - Ordem de exibição
- `created_at`, `updated_at`

### Outras Tabelas

Seguem padrão similar com foreign keys e timestamps.

---

## Arquivos de Configuração

### `server.js`
**Função**: Servidor Express principal

- Configura middleware (CORS, JSON, etc)
- Serve arquivos estáticos (front-end build)
- Serve uploads (`/uploads`)
- Registra todas as rotas da API
- Inicializa banco de dados
- Inicia servidor na porta 3001 (ou PORT do .env)

### `package.json` (raiz)
**Função**: Dependências do back-end

**Dependências principais**:
- `express` - Framework web
- `better-sqlite3` - Driver SQLite
- `jsonwebtoken` - JWT
- `bcryptjs` - Hash de senhas
- `multer` - Upload de arquivos
- `pdf-parse` - Análise de PDFs
- `mammoth` - Análise de Word
- `googleapis` - Integração Google Calendar

### `front-end/package.json`
**Função**: Dependências do front-end

**Dependências principais**:
- `react`, `react-dom` - Framework React
- `react-router-dom` - Roteamento
- `axios` - Cliente HTTP
- `chart.js`, `react-chartjs-2` - Gráficos
- `react-hot-toast` - Notificações
- `vite` - Build tool

### `.env` (exemplo: `env.example.txt`)
**Função**: Variáveis de ambiente

**Variáveis**:
- `PORT` - Porta do servidor (padrão: 3001)
- `JWT_SECRET` - Chave secreta para JWT
- `NODE_ENV` - Ambiente (development/production)
- `GOOGLE_CLIENT_ID` - Para integração Google (opcional)
- `GOOGLE_CLIENT_SECRET` - Para integração Google (opcional)

---

## Como Funciona

### Fluxo de Autenticação

1. Usuário faz login em `Login.jsx`
2. Front-end envia email/senha para `/api/auth/login`
3. Back-end valida credenciais
4. Back-end gera token JWT
5. Front-end armazena token no localStorage
6. Front-end configura header Authorization do axios
7. Front-end atualiza `AuthContext` com dados do usuário
8. Próximas requisições incluem token no header

### Fluxo de Upload de Avatar

1. Usuário clica na foto de perfil no `Header.jsx`
2. Abre seletor de arquivos (input hidden)
3. Usuário seleciona imagem
4. Front-end valida tipo e tamanho
5. Front-end faz POST para `/api/users/profile/avatar` com FormData
6. Back-end valida arquivo
7. Back-end salva em `uploads/avatars/`
8. Back-end atualiza banco de dados
9. Back-end retorna perfil atualizado
10. Front-end atualiza `AuthContext`
11. Header exibe nova foto

### Fluxo de Proteção de Rotas

1. Usuário tenta acessar rota protegida
2. `PrivateRoute.jsx` verifica se existe token
3. Se não existe, redireciona para `/login`
4. Se existe, verifica com `/api/auth/verify`
5. Se válido, renderiza componente da rota
6. Se inválido, redireciona para `/login`

### Fluxo de Criação de Tarefa

1. Usuário preenche formulário em `Tasks.jsx`
2. Front-end faz POST para `/api/tasks`
3. Header inclui token JWT
4. Middleware `authenticateToken` valida token
5. Controller recebe requisição
6. Service processa e salva no banco
7. Service calcula XP e atualiza gamificação
8. Response retorna tarefa criada
9. Front-end atualiza lista de tarefas
10. Front-end exibe notificação de sucesso

---

## Características Especiais

### Sistema de Gamificação

- Usuário ganha XP ao completar tarefas
- XP acumulada aumenta o nível
- Sequência de dias (streak) é mantida
- Medalhas são desbloqueadas por conquistas

### Análise Automática de Documentos

- Usuário envia PDF, Word ou texto
- Sistema extrai texto automaticamente
- Sistema identifica tarefas e prazos
- Sistema cria tarefas automaticamente
- Sistema sugere cronograma

### Integração com Calendários

- Conexão com Google Calendar
- Conexão com Outlook
- Sincronização bidirecional de eventos

### Acessibilidade

- Tema claro/escuro
- Tamanho de fonte configurável
- Contraste alto disponível
- Espaçamento ajustável

---

## Manutenção e Extensão

### Adicionar Nova Funcionalidade

1. **Back-end**:
   - Criar service em `back-end/services/`
   - Criar controller em `back-end/controllers/`
   - Criar rotas em `back-end/routes/`
   - Adicionar rota em `server.js`

2. **Front-end**:
   - Criar página em `front-end/src/pages/`
   - Adicionar rota em `App.jsx`
   - Adicionar link no `Sidebar.jsx`

### Debug

- Back-end: Logs no console
- Front-end: React DevTools
- Banco: SQLite Browser

---

## Conclusão

Esta documentação cobre toda a estrutura do projeto Focus. Para mais detalhes sobre uso, consulte o `README.md` principal na raiz do projeto.

**Última atualização**: Abril 2026

