# ORCA — Front-end Web

Aplicação web do sistema ORCA (Sistema de Monitoramento de Execução) para acompanhar projetos orçamentários, serviços terceirizados e editais públicos.

O front-end permite autenticar usuários, gerenciar projetos e membros, organizar rubricas, registrar movimentações financeiras e consultar indicadores consolidados.

## Tecnologias

- React 19
- TypeScript 5
- Vite 6
- React Router 7
- Tailwind CSS 3
- Axios
- Lucide React
- clsx e tailwind-merge

## Pré-requisitos

- Node.js 18 ou superior
- npm
- API ORCA executando em `https://localhost:8443` ou em outra URL configurada

## Configuração

Copie o arquivo de exemplo caso ainda não exista uma configuração local:

```bash
cp .env.example .env
```

Configure a URL base da API:

```env
VITE_API_URL=https://localhost:8443
```

O valor padrão é `https://localhost:8443`, usado também quando `VITE_API_URL` não está definido.

## Como executar

Na pasta `projeto-dac-front`:

```bash
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`.

Para gerar e visualizar o build de produção:

```bash
npm run build
npm run preview
```

## Funcionalidades

### Conta e autenticação

- Cadastro de usuário
- Login com retorno de token JWT
- Recuperação de senha por e-mail
- Redefinição de senha com código ou token
- Alteração da própria senha
- Consulta e atualização dos dados do perfil
- Logout com limpeza do token local

### Projetos

- Listagem separada entre projetos próprios e projetos dos quais o usuário participa
- Busca e filtros por nome, financiador, descrição e período
- Cadastro e edição de projetos
- Cadastro inicial de rubricas e membros
- Consulta de um projeto pelo identificador
- Exclusão de projetos pelo coordenador
- Exportação de relatório PDF

### Orçamento

- Estrutura de itens compostos e itens folha
- Hierarquia visual de rubricas
- Valor previsto, valor executado e saldo disponível
- Criação, edição e exclusão de rubricas

### Movimentações financeiras

- Registro de despesas vinculadas a uma rubrica folha
- Registro de remessas ou aportes
- Consulta de despesas e remessas
- Indicador de saldo insuficiente antes do lançamento de uma despesa
- Identificação do usuário autor enviada pela API

### Empréstimos

- Registro de empréstimos recebidos
- Consulta do extrato consolidado
- Acompanhamento do total recebido, devolvido e saldo devedor
- Registro de devoluções
- Estados: `PENDENTE`, `PARCIALMENTE_PAGO` e `QUITADO`

### Dashboard

- KPIs de orçamento, entradas, despesas, saldo e execução
- Gráficos de execução orçamentária e distribuição de recursos
- Lista unificada de despesas, remessas e empréstimos
- Informações da equipe do projeto
- Gerenciamento visual de membros

## Permissões por papel

O front-end consulta o papel do usuário no projeto e aplica os controles da interface:

| Papel | Projeto e membros | Orçamento | Lançamentos financeiros | Visualização/PDF |
|---|---:|---:|---:|---:|
| OWNER / Coordenador | Permitido | Permitido | Permitido | Permitido |
| MEMBER / Membro | Negado | Negado | Permitido | Permitido |
| VIEWER / Observador | Negado | Negado | Negado | Permitido |

As permissões visíveis são um reforço da interface. A autorização definitiva continua sendo aplicada pela API.

## Rotas da aplicação

Rotas públicas:

- `/login`
- `/cadastro`
- `/redefinir-senha`
- `/redefinir-senha/:token`

Rotas autenticadas:

- `/projetos` — hub de projetos
- `/projetos/novo` — criação de projeto
- `/projetos/:id` — dashboard do projeto
- `/projetos/:id/editar` — edição do projeto
- `/projetos/:id/membros` — dashboard com modal de membros aberto
- `/projetos/:id/orcamento` — orçamento e rubricas
- `/projetos/:id/movimentacoes/nova` — despesas e remessas
- `/projetos/:id/emprestimos` — empréstimos e devoluções
- `/perfil` — dados e segurança da conta

Rotas privadas exigem o token armazenado em `localStorage` na chave `@orca:token`. O cliente Axios também verifica a expiração do JWT e remove a sessão redirecionando para o login quando necessário.

## Comunicação com a API

A instância compartilhada Axios está em `src/services/api.ts`.

- `baseURL`: `VITE_API_URL` ou `https://localhost:8443`
- Requisições autenticadas incluem `Authorization: Bearer <token>`
- Respostas `401` removem o token e redirecionam para `/login`
- JWT expirado é detectado no interceptor de requisição

Os principais serviços estão organizados por domínio:

| Arquivo | Responsabilidade |
|---|---|
| `services/auth.ts` | Login, cadastro, recuperação de senha e dados do usuário |
| `services/projetos.ts` | Projetos, papéis e relatórios PDF |
| `services/membros.ts` | Associação e remoção de membros |
| `services/orcamento.ts` | Itens e hierarquia do orçamento |
| `services/movimentacoes.ts` | Despesas e remessas |
| `services/emprestimos.ts` | Empréstimos, extrato e devoluções |

## Comportamento sem a API

Algumas telas possuem dados demonstrativos locais (`MOCK_*`) quando o back-end não responde. Nesse modo, a interface continua exibindo layout e interações, mas não persiste alterações no servidor.

Esses dados são usados somente como fallback. O estado operacional normal é informado pelo campo `usingMock` interno de cada página e pela resposta real dos endpoints.

## Estrutura

```text
src/
├── components/
│   ├── dashboard/   # Cards, gráficos e modal de membros
│   ├── layout/      # Topbar e proteção de rotas
│   ├── projetos/    # Card e construtor de itens
│   └── ui/          # Componentes reutilizáveis
├── constants/       # Tema visual
├── pages/           # Telas e fluxos da aplicação
├── routes/          # Mapeamento das rotas
├── services/        # Clientes Axios por domínio
└── utils/           # Formatação, métricas e permissões
```

## Build

O script de build executa a verificação TypeScript e a geração pelo Vite:

```bash
npm run build
```

Os artefatos são gerados em `dist/`.
