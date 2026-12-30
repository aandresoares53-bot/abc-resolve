# Wagner Xavier — Hero Performance (SaaS)

Next.js (App Router) + Postgres (Neon, via Vercel Marketplace). PWA instalável.

- Site público, blog e planos: `/`
- Login: `/login` · Cadastro (com aprovação): `/cadastro`
- Aluno: `/app` · Administrador: `/admin`
- Primeiro acesso: `/setup` (exige a variável `SETUP_TOKEN`; some depois de criado o admin)

## Banco
Tudo fica no schema `hero`. `scripts/migrate.mjs` roda no build, é idempotente e não
altera tabelas de outros schemas (os dados da versão anterior continuam em `public`).

## Isolamento
Cada consulta do aluno filtra pelo id obtido da sessão no servidor; ids de formulário
são sempre combinados com esse id. Ações de administração exigem `requireAdmin()`.

## Local
    DATABASE_URL=postgres://... SETUP_TOKEN=... npm run build && npm start
