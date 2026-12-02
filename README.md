# 🐾 ONG Mãos e Patas — Front-end

Interface web da **ONG Mãos e Patas de Naviraí**, feita para divulgar animais resgatados, receber pedidos de adoção e dar à equipe da ONG um painel para gerenciar animais e solicitações.

> 🔗 Este repositório é o **front-end**. A API (Elysia + Prisma) está em [KevinWillyan456/ong-maos-e-patas-api](https://github.com/KevinWillyan456/ong-maos-e-patas-api).

---

## ✨ Visão geral

| Área               | O que tem                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Público**        | Página inicial institucional, listagem de animais com busca e filtros, detalhe do animal, cadastro/login, minha conta e minhas solicitações    |
| **Administrativo** | Painel com ações rápidas, CRUD completo de animais (com fotos por URL e características) e gestão das solicitações de adoção (aprovar/recusar) |

O visual usa **Tailwind CSS v4** com componentes no estilo **shadcn/ui** (Radix UI), ícones do **lucide-react**, notificações com **sonner** e tema claro/escuro com **next-themes**.

---

## 🧰 Tecnologias

- **[Next.js 15](https://nextjs.org/)** (App Router + Turbopack)
- **[React 19](https://react.dev/)**
- **[TypeScript](https://www.typescriptlang.org/)**
- **[Tailwind CSS v4](https://tailwindcss.com/)**
- **[Radix UI](https://www.radix-ui.com/)** / shadcn/ui
- **[react-hook-form](https://react-hook-form.com/)** + **[Zod](https://zod.dev/)**
- **[nuqs](https://nuqs.dev/)** para estado na URL (filtros)
- **[pnpm](https://pnpm.io/)** como gerenciador de pacotes

---

## ✅ Pré-requisitos

- **Node.js 20+**
- **pnpm 9+** (`npm i -g pnpm`)
- A **API rodando** em `http://localhost:5555` (veja o [README da API](https://github.com/KevinWillyan456/ong-maos-e-patas-api))

---

## 🚀 Como rodar

```bash
# 1. Instale as dependências
pnpm install

# 2. Configure as variáveis de ambiente
cp .env.example .env

# 3. Suba o servidor de desenvolvimento
pnpm dev
```

Acesse **http://localhost:3000**.

### Variáveis de ambiente

| Variável              | Obrigatória | Descrição                                                    |
| --------------------- | ----------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL` | sim         | URL base da API. Em desenvolvimento: `http://localhost:5555` |

> O valor é lido no cliente, então **nunca** coloque segredos em variáveis `NEXT_PUBLIC_*`.

---

## 📜 Scripts

| Comando      | Descrição                                 |
| ------------ | ----------------------------------------- |
| `pnpm dev`   | Servidor de desenvolvimento com Turbopack |
| `pnpm build` | Build de produção                         |
| `pnpm start` | Sobe o build de produção                  |
| `pnpm lint`  | ESLint em todo o projeto                  |

Para formatar um diretório com Prettier (o Tailwind CSS é ordenado automaticamente):

```bash
npx prettier --write "src/app"
```

> Evite globs com parênteses/colchetes nos caminhos (ex.: `src/app/(admin)/**`): o Prettier falha ao interpretá-los. Passe o diretório.

---

## 🗺️ Rotas

### Público

| Rota                   | Descrição                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `/`                    | Home institucional, redes sociais e por que adotar                                         |
| `/adopt`               | Animais disponíveis, com busca por nome e filtros de espécie, gênero, porte e faixa etária |
| `/adopt/[id]`          | Detalhe do animal, fotos, características e botão para solicitar adoção                    |
| `/login`               | Login (JWT salvo em `localStorage`)                                                        |
| `/register`            | Cadastro de adotante                                                                       |
| `/minha-conta`         | Dados pessoais e endereço do usuário                                                       |
| `/minhas-solicitacoes` | Solicitações enviadas, com opção de cancelar                                               |

### Administrativo (requer `tipo = ADMIN`)

| Rota                         | Descrição                                                                                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin`                     | Painel com indicadores (animais, disponíveis, solicitações pendentes, adoções aprovadas e usuários) e **ações rápidas** para cadastrar/gerenciar animais e ver solicitações |
| `/admin/animais`             | Listagem paginada com editar/excluir                                                                                                                                        |
| `/admin/animais/novo`        | Cadastro de animal                                                                                                                                                          |
| `/admin/animais/[id]/editar` | Edição do animal, fotos e características                                                                                                                                   |
| `/admin/solicitacoes`        | Solicitações de adoção: aprovar ou recusar                                                                                                                                  |

> O guard do painel é **client-side** (o token fica no `localStorage`), mas a autorização real acontece na API, que exige um usuário com `tipo = ADMIN`. Para virar administrador, cadastre-se normalmente e altere o usuário no banco — há um exemplo no [README da API](https://github.com/KevinWillyan456/ong-maos-e-patas-api#criando-o-primeiro-administrador).

---

## 📁 Estrutura do projeto

```
src/
└── app/
    ├── (admin)/                 # Área restrita, com layout próprio
    │   ├── layout.tsx           # Sidebar + guard de ADMIN
    │   └── admin/
    │       ├── page.tsx         # Painel / ações rápidas
    │       ├── animais/         # Listagem, cadastro, edição e formulário
    │       └── solicitacoes/    # Gestão de pedidos de adoção
    ├── (public)/                # Área aberta
    │   ├── (home)/              # Landing page
    │   ├── adopt/               # Listagem e detalhe públicos
    │   ├── login/  register/
    │   ├── minha-conta/
    │   └── minhas-solicitacoes/
    ├── _components/             # Componentes compartilhados (ui/, footer, header...)
    ├── _contexts/               # AuthContext
    └── _lib/                    # api.ts, utils, máscaras e helpers
```

- `src/app/_lib/api.ts` centraliza o `fetch`: monta a URL da API, injeta o token quando necessário e devolve `{ success, data, error, status }`.
- `src/app/_contexts/AuthContext.tsx` carrega `/auth/me`, expõe `login`, `logout` e `refreshUser`.
- `src/app/_lib/animal.ts` concentra as listas e rótulos de espécie, gênero e porte.

---

## 🖼️ Sobre as fotos dos animais

O cadastro aceita **URLs de imagens** (não há upload de arquivo). O `next.config.ts` libera qualquer hostname em `remotePatterns`, então qualquer link `http(s)` funciona no `next/image`.

Quando um animal não tem foto, as telas públicas mostram um bloco neutro com ícone de pata e o texto **“Sem foto”** — nunca a imagem de outro animal.

> A API ainda não persiste a ordem das fotos; a primeira retornada é usada como capa.

---

## 🧪 Qualidade de código

O projeto usa **ESLint** (`eslint-config-next` + `eslint-plugin-react-hooks`) e **Prettier** com o plugin do Tailwind. Merge de classes utilitárias é feito com `tailwind-merge` via `cn()`.

```bash
pnpm lint
npx tsc --noEmit
```

---

## 🤝 Contribuindo

1. Crie uma branch a partir de `development`.
2. Faça commits pequenos e descritivos.
3. Antes de abrir o PR, rode `pnpm lint` e `npx tsc --noEmit`.

---

<div align="center">

Feito com 🐶🐱 para a **ONG Mãos e Patas de Naviraí**.

</div>
