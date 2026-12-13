# Changelog

[![Keep a Changelog](https://img.shields.io/badge/Keep%20a%20Changelog-1.0.0-orange)](https://keepachangelog.com/pt-BR/1.0.0/)
[![Semantic Versioning](https://img.shields.io/badge/Semantic%20Versioning-2.0.0-blue)](https://semver.org/lang/pt-BR/spec/v2.0.0.html)

Todas as mudanças relevantes do 🧮 **CalcDirect** ficam registradas neste arquivo. O projeto segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), que organiza cada versão em blocos legíveis (o que foi adicionado, alterado, corrigido ou removido), e o [Versionamento Semântico](https://semver.org/lang/pt-BR/spec/v2.0.0.html) (SemVer), no formato MAJOR.MINOR.PATCH: versão maior para mudanças que quebram compatibilidade, menor para recursos novos e patch para correções. Cada versão publicada recebe a tag `vX.Y.Z` e uma Release no GitHub.

---

## [Unreleased]

_Nada ainda._

---

## [1.3.1] - 2026-12-13

### Changed
- **Resultado ao vivo maior**: a prévia do resultado embaixo da conta passou de 24 px para até 40 px (até 32 px com o modo científico aberto), para ler o número com facilidade.

---

## [1.3.0] - 2026-12-13

### Added
- **Unidades de medida**: nova página `unidades.html`, aberta pelo menu lateral (☰ → **Unidades de medida**). Em cada uma das 8 grandezas (massa, volume, pressão, temperatura, comprimento, energia na forma de calor, tempo e mol), você **converte** o valor, vê a **regra de três passo a passo** (ou a fórmula, na temperatura), o mesmo valor em todas as unidades e uma seção para **conhecer as unidades**: unidade-padrão do SI, relações e exemplos resolvidos. No mol, há a conversão para a quantidade de entidades (átomos, íons, elétrons, nêutrons, moléculas) e o total de átomos a partir do número de átomos da fórmula (ex.: 3 para H₂O). Funciona offline.
- `docs/units.js` (dados e conversões, sem `eval`), `docs/unidades.js` (tela) e `tests/units.test.js`, que o CI passa a rodar; a CSP da página nova também é conferida pelo CI.

### Fixed
- **Modo científico cortado na parte de baixo** em celulares como o Samsung Galaxy A34 5G (e no limite no Galaxy A14 5G): a última linha de teclas (`0`, `00`, `,`, `=`) ficava atrás da barra de navegação. As teclas agora têm uma altura ideal, mas encolhem até um mínimo confortável para caber em qualquer altura de tela, e o visor fica mais compacto com o modo científico aberto. O modo padrão não muda.

---

## [1.2.1] - 2026-12-13

### Fixed
- **Convite de instalação não aparecia no Android.** O Chrome para Android só dispara o `beforeinstallprompt` depois de um toque e cerca de 30 segundos de uso, e nunca quando o app já está instalado; o convite dependia só desse evento. Agora, no celular, o aviso **Instalar a CalcDirect** aparece 4 s após abrir mesmo sem o evento: se a janela nativa estiver disponível, ela abre; se não, aparece o passo a passo do navegador (Chrome, Samsung Internet, Firefox e Edge).
- O evento `beforeinstallprompt` passa a ser capturado no `theme.js`, no `<head>`, para não se perder quando chega antes do `app.js`.
- **Versão nova só aparecia na segunda abertura.** O *service worker* servia a página do cache antes da rede. Agora a navegação é “rede primeiro” (com limite de 3 s e cópia offline de reserva), e o pré-cache usa `cache: 'reload'` para não herdar arquivos antigos do cache HTTP.

### Added
- Detecção de app já instalado no Android (`getInstalledRelatedApps` + `related_applications` no manifesto): o convite não aparece para quem já instalou.
- `screenshots` no `site.webmanifest` (modo padrão, científico e seletor de temas), que deixam a janela de instalação do Android maior e com prévias.

---

## [1.2.0] - 2026-12-13

### Added
- **Convite para instalar o app** na própria página: um aviso no rodapé (**Instalar a CalcDirect**) aparece 2,5 s depois de abrir, sem atrapalhar a primeira conta.
  - **Chrome, Edge e Samsung Internet:** o botão **Instalar** abre a janela nativa de instalação (evento `beforeinstallprompt`).
  - **iPhone e iPad:** o botão abre o passo a passo do Safari (**Compartilhar → Adicionar à Tela de Início**), já que o Safari não tem instalação automática.
  - **Agora não** esconde o convite por 7 dias; o item **Instalar app** continua nos menus **≡** e **⋮**.
  - Nada aparece quando o app já está instalado (modo *standalone*) ou logo depois de instalar (evento `appinstalled`).

### Changed
- `PRIVACIDADE-E-TERMOS.md` e `privacidade.html` citam o novo item guardado no aparelho (data do “Agora não”).

---

## [1.1.0] - 2026-12-13

### Added
- **27 temas de cores** (22 claros e 5 escuros: Noite verde, Meia-noite, Matrix, Cyber neon e Escuro laranja), escolhidos em **⋮ → Tema** ou **≡ → Temas de cores**. A escolha fica salva no aparelho, é aplicada antes de a página aparecer (sem piscar) e muda a cor da barra do sistema (`theme-color`).
- `docs/theme.js` com a lista de temas e `tools/gen_themes.py`, que gera a lista e o bloco de temas do `style.css` a partir de uma única fonte.
- `tests/themes.test.js` e um passo no CI e no deploy que conferem se cada tema tem cor e amostra no CSS.
- **Política de Privacidade e Termos de Uso**: `PRIVACIDADE-E-TERMOS.md` na raiz e a página `docs/privacidade.html`, gerada por `tools/build_privacidade.py`, com link no menu **≡**.
- **Banner e prévia social** `docs/og-image.png` (1200×630) com Open Graph e Twitter Card; galeria `assets/temas.png` no README.
- Ícones `favicon.ico` (16, 32 e 48 px), `favicon-96x96.png` e `apple-touch-icon.png` (180 px).
- `sitemap.xml`, `CNAME`, `.nojekyll` e `docs/.gitignore`.
- Menu **≡** com links para Privacidade e Termos, código no GitHub e a versão do app.
- **Esc** fecha menus e o seletor de temas.
- Documentação no padrão da família gerivan.me: `README.md` reescrito, `CALCDIRECTCALCULATION.md`, `CONTRIBUTING.md`, `RELEASE.md`, `SECURITY.md` ampliado e modelos de *issue* em `.github/ISSUE_TEMPLATE/` (`bug_report.md`, `issue_template.md`, `config.yml`).

### Changed
- **Porcentagem relativa:** `200 + 10%` agora dá `220` e `200 − 10%` dá `180`, como nas calculadoras de mão. Em multiplicações (`200 × 10%` = `20`) e outras combinações, `%` continua sendo ÷ 100.
- Cores do CSS passam a usar variáveis (`--g`, `--gt`, `--on`, `--disp`, `--surf`...), permitindo temas claros e escuros.
- `security.txt` ganha o contato por e-mail; `robots.txt` aponta o `sitemap.xml`.
- Página 404 com o texto “Essa conta não fecha” e o tema escolhido pelo usuário.
- CI passa a conferir também a CSP da `privacidade.html`; o `manual.yml` confere os novos arquivos publicados.
- `actions/configure-pages` atualizado para a v6 (Dependabot).

---

## [1.0.0] - 2026-12-12

Primeira versão pública, preparada para [calc.gerivan.me](https://calc.gerivan.me/) (GitHub Pages a partir de `docs/`).

### Added
- Calculadora **padrão** com visual inspirado na calculadora clássica do Android: barra verde, visor com cursor, **C**, **( )** inteligente, **%**, **00**, vírgula decimal e separador de milhar pt-BR.
- **Modo científico** (**•••**): `sin`, `cos`, `tan` e inversas em DEG/RAD, `ln`, `log`, `√`, `x²`, `xʸ`, `n!`, `1/x`, `|x|`, `π`, `e`, `EXP` e `Ans`.
- **Resultado ao vivo**, **histórico** das últimas 50 contas e **Copiar resultado**.
- **Teclado físico** e retorno tátil.
- **PWA** instalável, em tela cheia, com *service worker* offline-first.
- Interpretador próprio em `docs/core.js`, sem `eval()`.
- `tests/core.test.js` e os workflows `ci.yml`, `deploy.yml` e `manual.yml`, além do `dependabot.yml`.

### Security
- **CSP** `default-src 'none'; script-src 'self'; style-src 'self'`, sem `unsafe-inline` e sem `unsafe-eval`, e nenhum código embutido no HTML.
- `referrer` `no-referrer`, `security.txt` (RFC 9116) e nenhum recurso de terceiros.

---

#### Copyright © 2026 Gerivan Costa dos Santos
