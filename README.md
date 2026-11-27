# Agenda Fluxograma — PWA com sincronização NO PC

## Arquitetura
- **Front-end estático** (HTML + Tailwind CDN + JS puro, sem build).
- **Local-first:** tudo grava primeiro no aparelho (localStorage). A nuvem é sincronizada em segundo plano.
- **Nuvem:** Supabase (Postgres + Auth). Uma linha por usuário em `agenda_state` (JSON), protegida por RLS.
- **Sync:** a cada alteração (após ~1,2 s), ao voltar a conexão, ao focar a aba e a cada 30 s.
  Mescla por item (eventos, ramificações, metas): vence a edição mais recente; exclusões viram "tombstones".
  Controle otimista por `rev`; se outro aparelho gravou antes, baixa, mescla e tenta de novo.
- **Offline:** alterações ficam marcadas como pendentes e sobem sozinhas quando a conexão volta.
- **Service Worker:** cacheia arquivos estáticos (stale-while-revalidate). Chamadas ao Supabase nunca passam pelo cache.

## Publicar no GitHub Pages (recomendado)
1. Crie um repositório público no GitHub (ex.: `agenda`).
2. Envie TODO o conteúdo da pasta (inclusive `.github/`). Pelo terminal:
   `git init -b main && git add . && git commit -m "primeira versão" && git remote add origin https://github.com/SEU-USUARIO/agenda.git && git push -u origin main`
   (Pelo site: *Add file → Upload files*. Se a pasta oculta `.github` não subir, use *Create new file*, digite `.github/workflows/pages.yml` e cole o conteúdo.)
3. Em *Settings → Pages → Source*, escolha **GitHub Actions**.
4. Aguarde o deploy na aba *Actions*. O app ficará em `https://SEU-USUARIO.github.io/agenda/` — é esse o link que você abre no celular e instala.
5. **Atualizações:** a cada novo `push` na `main`, o workflow troca a versão do cache. Quem tem o app instalado vê o aviso "🔔 Nova versão disponível" ao abrir (verifica ao abrir, ao voltar para o app e a cada 30 min) e basta tocar em **Atualizar**.
   Sem o Actions, aumente `V` em `sw.js` (ex.: `agenda-v2`) a cada publicação.
   Observação: GitHub Pages é estático, então não há push em segundo plano com o app fechado.

## Passo a passo
1. **Supabase:** crie um projeto em supabase.com → SQL Editor → cole e rode `supabase/schema.sql`.
2. Em *Authentication → Providers*, deixe **Email** ativo. (Para testar rápido, desligue "Confirm email".)
3. Em *Project Settings → API*, copie **Project URL** e **anon public key** para o `config.js`.
4. **Hospedagem com HTTPS** (obrigatório): Netlify Drop (arraste a pasta), Cloudflare Pages, Vercel ou GitHub Pages.
5. No Supabase, *Authentication → URL Configuration*: coloque a URL do site em **Site URL**.
6. **Instalar:**
   - PC (Chrome/Edge): botão "Instalar app" no topo ou ícone na barra de endereço.
   - Android (Chrome): menu ⋮ → Instalar app.
   - iPhone (Safari): Compartilhar → Adicionar à Tela de Início.
7. **Testar sync:** crie conta no PC, adicione um evento; entre com a mesma conta no celular (aparece em segundos).
   Teste também modo avião: edite offline, reconecte e veja "Sincronizado".

## Status no topo
Salvando… · Sincronizado · Offline — salvo no aparelho · Erro de rede · Modo local · Entre para sincronizar

## Limitações conhecidas
- Conflito no **mesmo evento** nos dois aparelhos ao mesmo tempo: vence a última edição (o evento inteiro).
- Atualização por polling (30 s), não em tempo real.
- Tailwind via CDN (play) é prático, mas para produção o ideal é compilar o CSS. O SW já guarda o script para uso offline.
- Ao publicar nova versão, aumente `V` em `sw.js` (ex.: `agenda-v2`).
- "Sair" apaga os dados locais do aparelho (os da nuvem permanecem).
