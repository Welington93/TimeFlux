# Histórico de mudanças — TimeFlux

Todas as mudanças do app ficam registradas aqui, em português do Brasil, com o autor de cada uma.

**Como a versão funciona** (formato `MAIOR.MENOR.CORREÇÃO`, ex.: `1.0.1`):
- **CORREÇÃO** (último número): correções de bugs e ajustes pequenos.
- **MENOR** (número do meio): funções novas que não quebram nada.
- **MAIOR** (primeiro número): mudanças grandes.

O número da versão fica em **um lugar só: `package.json`**. O Android (`versionName`/`versionCode`) e o texto exibido no app são gerados a partir dele no build do APK. Ao lançar uma versão nova, também atualize `APP_VERSION` no `index.html` (usado pela versão web/PWA).

**Autores**
- **Welington93**: criador do app original (PWA "Fluxo · Agenda").
- **arthuislan**: versão Android (APK) e correções.

---

## [1.0.1] — 28/11/2026

Autor: **arthuislan**. Branch `apk`.

### Adicionado
- Controle de versão do app. Esta é a primeira versão numerada depois da 1.0.0.
- Texto discreto **"TimeFlux v1.0.1"** no fim da aba **Metas**, usando o estilo cinza que o app já tinha (`.mu`). Cores e visual não mudaram.
- Arquivo `versao.json` dentro do APK, que vai servir de base para o futuro aviso de "Nova versão disponível".
- Este arquivo `CHANGELOG.md`.

### Alterado
- `package.json`: versão `1.0.0` → `1.0.1`.
- `android/app/build.gradle`: a versão do Android agora é lida do `package.json`. `versionName` passou de `"1.0"` para `"1.0.1"` e `versionCode` de `1` para `10001` (conta: maior×10000 + menor×100 + correção). Ele sempre sobe a cada versão, para o APK novo instalar por cima do antigo sem perder os dados.
- `index.html`: nova constante `APP_VERSION` e o texto de versão na aba Metas.
- `scripts/build-www.mjs`: no build do APK, grava a versão do `package.json` no app e avisa se o `index.html` estiver com outro número.
- `.github/workflows/android.yml`: o release do GitHub passa a mostrar o número da versão no título ("TimeFlux 1.0.1"). O link de download do APK continua o mesmo.

---

## [1.0.0] — 28/11/2026 (versão base)

Marcada com a etiqueta `v1.0.0` no commit `38f8e2c`.

### App original — Welington93
- PWA "Fluxo · Agenda" num único `index.html`: Linha do Tempo 3D (ilhas, barco, personagens), Calendário, Metas e Pomodoro. Dados salvos no aparelho (`localStorage`).

### Versão Android e correções — arthuislan
- `1df9f37`: projeto Android com Capacitor 8 (`com.timeflux.app`, nome TimeFlux, ícone verde, tela de abertura escura, só retrato). Script `scripts/build-www.mjs`. Notificações nativas agendadas (eventos e Pomodoro, funcionando com o app fechado), botão voltar do Android, Pomodoro com um cronômetro só, um único AudioContext, limpeza das notificações, áreas seguras da tela, service worker só no navegador.
- `7095f74`: workflows do GitHub: `android.yml` gera o APK e publica no release; `pages.yml` corrigido (ícones e cache do `sw.js`).
- `38f8e2c`: o workflow do APK passa a usar o SDK Android que já vem no GitHub (o passo `setup-android` quebrava o build).
