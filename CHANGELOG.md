# Changelog

[![Keep a Changelog](https://img.shields.io/badge/Keep%20a%20Changelog-1.0.0-orange)](https://keepachangelog.com/pt-BR/1.0.0/)
[![Semantic Versioning](https://img.shields.io/badge/Semantic%20Versioning-2.0.0-blue)](https://semver.org/lang/pt-BR/spec/v2.0.0.html)

Todas as mudanças relevantes do 🧮 **CalcDirect** ficam registradas neste arquivo. O projeto segue o padrão [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/), que organiza cada versão em blocos legíveis (o que foi adicionado, alterado, corrigido ou removido), e o [Versionamento Semântico](https://semver.org/lang/pt-BR/spec/v2.0.0.html) (SemVer), no formato MAJOR.MINOR.PATCH: versão maior para mudanças que quebram compatibilidade, menor para recursos novos e patch para correções. Cada versão publicada recebe a tag `vX.Y.Z` e uma Release no GitHub.

---

## [Unreleased]

### Changed
- **Painel de escolha** de unidade e moeda no lugar da lista nativa do Android: tem busca, botão **✕** e fecha também tocando fora ou no **Voltar** do celular. A unidade atual já aparece marcada.
- Escolher em **De** a unidade (ou moeda) que já está em **Para**, ou o contrário, agora **inverte as duas**, em vez de converter uma unidade nela mesma.

---

## [1.9.0] - 2026-12-27

### Added
- **13 teclas no modo científico**, que passa de 20 para 33 teclas:
  - hiperbólicas `sinh`, `cosh`, `tanh` e as inversas `sinh⁻¹`, `cosh⁻¹`, `tanh⁻¹` (não dependem de DEG/RAD);
  - raiz cúbica `∛` e raiz de índice n `ⁿ√x` (`3 ⁿ√ 27 = 3`; índice ímpar aceita número negativo);
  - `10ˣ` e `eˣ`;
  - `mod` (resto com o sinal do divisor: `−7 mod 3 = 2`), `nPr` (arranjos) e `nCr` (combinações).
- **14 grandezas no conversor**: Aceleração, Taxa de dados, Frequência, Densidade, Vazão, Consumo de combustível, Viscosidade, Corrente elétrica, Tensão elétrica, Resistência elétrica, Carga elétrica, Luminosidade, Concentração e Radioatividade. Conversor: **28 grandezas e 349 unidades** (eram 14 e 179), cada uma com relações, dica e exemplos resolvidos.
- Conversão entre unidades **inversas**: `12,5 km/L = 8 L/100 km`, com a conta explicada na tela.

### Changed
- Teclado científico com 7 fileiras. Em telas baixas ele rola, sem espremer as teclas nem cortar o teclado numérico; o visor fica mais compacto nesse modo.
- Tocar em `10ˣ` depois de um número multiplica: `5` e `10ˣ` viram `5×10^(`.

### Fixed
- Continuar uma conta a partir de um **resultado negativo** (`3 − 5 =` e depois `+ 3`) dava “símbolo inválido”.
- `x²` sobre um resultado negativo agora eleva o número inteiro: `(−2)² = 4`.
- Em telas de 320×568, a tecla **=** ficava fora da tela no modo científico.

### Tests
- `tests/ui.test.js` (novo): aperta todas as teclas do `index.html` e confere que cada uma tem função.
- `tests/core.test.js` e `tests/units.test.js`: casos de referência das funções e grandezas novas, recusa de tipos que não se convertem e mesma ordem no menu e nas abas.

---

## [1.8.0] - 2026-12-26

### Added
- **Força e momento no conversor** (`unidades.html#forca`, ☰ → Conversor → **Força e momento** 🏗️), a 14ª grandeza, pensada para estruturas e obras:
  - **Força:** newton (N), decanewton (daN), **quilonewton (kN)**, meganewton (MN), quilograma-força (kgf), tonelada-força (tf), libra-força (lbf), kip e dina;
  - **Momento (força × distância):** N·m, **kN·m**, MN·m, kN·cm, kgf·m, kgf·cm, tf·m, lbf·ft, lbf·in e kip·ft;
  - gravidade padrão g = 9,80665 m/s² (1 kgf = 9,80665 N; 1 kN ≈ 101,97 kgf; 1 tf·m ≈ 9,81 kN·m), com regra de três, relações, dica de obra e três exemplos resolvidos; a aba abre com 1.500 kN → kgf.
- O conversor agora entende grandezas com **dois tipos de unidade**: o **Para** só lista o tipo da unidade do **De**, a tabela “o mesmo valor em todas as unidades” mostra só esse tipo e a lista “Conheça as unidades” separa Força e Momento. Força nunca é convertida em momento (`tipos diferentes`).
- Conversor: **14 grandezas e 179 unidades** (eram 13 e 160).

### Tests
- `tests/units.test.js`: 17 conversões (entre elas 1.500 kN = 152.957,43 kgf) de referência de força e momento, recusa de kN → kN·m, uma unidade-padrão do SI por tipo (N e N·m), contagem de 9 unidades de força e 10 de momento, e a ida e volta feita só dentro de cada tipo.

---

## [1.7.0] - 2026-12-23

### Added
- **Quatro operações na Moeda:** teclas ÷, ×, −, + e = no teclado da tela. A conta aparece no visor com o total embaixo, e o valor convertido acompanha a cada tecla; × e ÷ vêm antes de + e −, como na calculadora. Funciona nos dois valores e no teclado físico (`+ - * /`, Enter).
- **Banco Central na Moeda:** real, dólar, euro, libra, iene, franco suíço, dólares canadense e australiano e coroas dinamarquesa, norueguesa e sueca usam o último boletim PTAX quando ele é mais recente que a cotação diária. A tela mostra a data do boletim e “Banco Central”. As demais moedas continuam na ExchangeRate-API, e cada fonte cobre a falha da outra.

### CI
- **Cotações conferidas às 12h e às 17h (Brasília)**, além da execução da noite. O job `reserva` deixa de esperar 28 dias: grava o `docs/rates.json` sempre que a fonte tiver publicado cotação nova. A ExchangeRate-API publica uma vez por dia (~00:02 UTC), e o Banco Central, em dias úteis, até o começo da tarde. Textos da Moeda, da Política de Privacidade e do README atualizados.
- **Reserva mensal das cotações:** novo job `reserva` no `deploy.yml`. Nas execuções agendadas, quando o `docs/rates.json` do repositório tem 28 dias ou mais, ele baixa a cotação do dia, confere com `tests/money.test.js` e grava um commit (`chore(cotações): …`). Isso renova a cópia de reserva e mantém o repositório ativo: o GitHub desliga agendamentos de repositórios públicos após 60 dias sem atividade, e as execuções agendadas sozinhas não contam. Só esse job tem permissão de escrita, e só grava `docs/rates.json`; commits feitos pelo `GITHUB_TOKEN` não disparam outros workflows.
- `workflow_dispatch` do deploy ganhou a opção **forcar_reserva**, para gravar a reserva na hora.

---

## [1.6.0] - 2026-12-14

### Added
- **Programador** (`programador.html`, ☰ → **Programador**), no padrão da Calculadora do Windows:
  - HEX, DEC, OCT e BIN lado a lado; toque numa base para digitar nela (as teclas A–F e os dígitos fora da base ficam desativados);
  - palavras de **QWORD (64), DWORD (32), WORD (16) e BYTE (8)** bits em complemento de dois, com estouro que “dá a volta”;
  - **Bit a bit**: AND, OR, XOR, NAND, NOR e NOT; **Deslocamento**: aritmético, lógico e rotação circular (« e »); `%` é o resto da divisão;
  - teclado de **bits**: os 64 bits agrupados de 4 em 4, para ligar e desligar com um toque;
  - teclado físico (0–9, A–F, `& | ^ ~ < >`, Enter, Backspace, Esc).
- **Representação gráfica** (`grafico.html`, ☰ → **Representação gráfica**), com os dois modos do Windows:
  - **gráfico**: grade 1-2-5, várias funções coloridas, arrastar, pinça e roda do mouse para zoom, enquadrar, valores ponto a ponto e salvar/compartilhar como PNG;
  - **funções (f(x))**: até 8 funções, cada uma com o corte no eixo y e as raízes visíveis; teclado com 2ⁿᵈ, Trigonometria (sin a cot, inversas e hiperbólicas) e Função (|x|, piso, teto, arredondar, sinal, n!, ∛, log₂, x³); radianos ou graus.
  - Motor `graphcore.js` com analisador próprio: o texto digitado nunca é executado como código.
- **Cálculo de data** (`datas.html`, ☰ → **Cálculo de data**):
  - **Diferença entre datas** em anos, meses e dias (como no Windows), total de dias, semanas, horas e **dias úteis**, com opção de **descontar os feriados nacionais** (inclusive Sexta-feira Santa, pela data da Páscoa, e o 20 de novembro, desde 2024);
  - **Adicionar ou subtrair** anos, meses e dias, com atalhos +30, +60 e +90 dias e a data por extenso.
- **Moeda** (`moeda.html`, ☰ → Conversor → **Moeda**): mais de 160 moedas (real, dólar, euro, peso argentino, guarani, boliviano…), dois valores editáveis como no Windows, taxa “1 USD = 5,77 BRL”, data da cotação, **Atualizar taxas** e funcionamento offline com a última cotação.
  - **As cotações não saem do aparelho do usuário para outro site**: o `deploy.yml` baixa as cotações do dia (ExchangeRate-API, acesso aberto) **uma vez por dia** com `tools/update_rates.mjs` e publica `rates.json` no próprio site; a página só lê `calc.gerivan.me` (`connect-src 'self'`). Se a consulta falhar, fica o `rates.json` do repositório.
  - Atribuição “Rates By Exchange Rate API” na página, como exigem os termos do serviço.
- `deploy.yml` passa a rodar também **todo dia às 01:17 UTC**, para publicar as cotações.
- Testes: `prog.test.js`, `graph.test.js`, `dates.test.js` e `money.test.js` no CI e no deploy; `manual.yml` confere as novas páginas e se as cotações no ar têm menos de 3 dias.

### Changed
- Menu ☰ no padrão do Windows: **Calculadora** (Padrão, Científica, Representação gráfica, Programador, Cálculo de data, Bhaskara) e **Conversor** (Moeda + 13 grandezas), todos com ícone.
- **Política de Privacidade e Termos** (versão 1.1): explica como as cotações chegam sem que o aparelho fale com o serviço de cotações, os novos itens guardados no aparelho e os limites de Moeda, Cálculo de data e Programador.
- `tools/build_privacidade.py` lê a versão do `config.js` (antes ficava fixa no código e saía desatualizada).
- Service worker: `rates.json` vem da rede primeiro (cotação do dia) e da cópia guardada quando não há internet.

### Fixed
- Raízes da Representação gráfica: assíntotas (como as de `tan x` em ±π/2) não aparecem mais como raízes.

---

## [1.5.0] - 2026-12-14

### Added
- **Conversor completo, no padrão da Calculadora do Windows**: a página **Unidades de medida** passa de 8 para **13 grandezas** e de 31 para **160 unidades**, todas offline.
  - **Novas grandezas:** **Área** (mm² a milha quadrada, hectare, acre e os alqueires paulista e goiano/mineiro), **Velocidade** (cm/s, m/s, km/h, ft/s, mph, nó e Mach), **Potência** (W, kW, MW, cavalo-vapor, horsepower, BTU/h do ar-condicionado, BTU/min e pé-libra/min), **Dados** (bit, nibble, byte e todos os prefixos decimais e binários até yotta/yobi: KB, KiB, MB, MiB…) e **Ângulo** (volta, grau, minuto e segundo de arco, radiano e grado).
  - **Massa:** hectograma, decagrama, decigrama, centigrama, quilate, libra, onça, stone e toneladas curta (EUA) e longa (RU).
  - **Volume:** medidas de cozinha do Brasil (xícara 240 mL, colher de sopa e de chá), medidas americanas e inglesas (colheres, onça fluida, xícara, pint, quart e galão), polegada, pé e jarda cúbicos e barril de petróleo.
  - **Pressão:** bar, milibar, hectopascal, megapascal, psi (a “libra” do calibrador), kgf/cm² e metro de coluna d’água.
  - **Comprimento:** hectômetro, decâmetro, micrômetro (mícron), nanômetro, polegada, pé, jarda, milha e milha náutica.
  - **Energia (calor):** watt-hora, quilowatt-hora (conta de luz), BTU, pé-libra e elétron-volt.
  - **Tempo:** microssegundo, milissegundo, dia, semana e ano (365 dias).
  - **Mol:** quilomol, milimol, micromol e nanomol.
- **Menu Conversor** no ☰, como na Calculadora do Windows: as 13 grandezas listadas com ícone, cada uma abrindo direto na sua aba (`unidades.html#potencia`, `#dados`…).
- `tools/gen_themes.py` no repositório (o README já apontava para ele), agora com o tema padrão Menta.
- Testes: mais de 70 conversões de referência (fatores exatos de polegada, libra, galão, BTU, cv, hp…), checagem de unidades repetidas e fatores positivos, sincronia entre o menu ☰ e as grandezas, e tema padrão Menta.

### Changed
- **Temas num card só:** as 27 cores aparecem juntas numa grade compacta, sem rolagem (testado de 320×568 a 1280×800), com o nome do tema atual no topo e a legenda dos temas escuros. Antes, as cores ficavam divididas entre “Claros” e “Escuros” e parte delas só aparecia rolando.
- **Cor padrão: Menta.** Quem abre a CalcDirect pela primeira vez vê o tema Menta; a barra do celular, o manifesto do app e todas as páginas usam a cor `#26a69a`. Quem já escolheu um tema continua com a sua escolha.
- `fmt(v, { exato: true })` em `core.js`: o conversor mostra valores minúsculos (1 eV = 1,602176634E−19 J) em vez de zerá-los; a calculadora continua escondendo o ruído abaixo de 10⁻¹².
- Ângulos aparecem colados ao número (`180°`, `30′`), e temperaturas mantêm o espaço (`25 °C`).
- `manual.yml` passa a conferir no ar também as páginas e scripts de Unidades e Bhaskara.

---

## [1.4.0] - 2026-12-13

### Added
- **Fórmula de Bhaskara**: nova página `bhaskara.html`, aberta pelo menu lateral (☰ → **Bhaskara (2º grau)**). Você digita **a**, **b** e **c** (com teclado numérico no celular) e vê na hora:
  - a equação montada enquanto digita (ex.: `x² − 10x + 9 = 0`);
  - o **Δ**, as raízes **x₁** e **x₂** e o **passo a passo** completo;
  - para Δ < 0, as **raízes complexas** (ex.: `−1 ± 2i`);
  - **gráfico da parábola** com raízes e vértice;
  - vértice, valor mínimo/máximo, concavidade, soma e produto das raízes e forma fatorada.
- A página também resolve o **1º grau** quando a = 0, traz **exemplos prontos** (Δ > 0, Δ = 0, Δ < 0, incompletas, a < 0), um **histórico próprio** (até 20 equações, só no aparelho) e o botão **Copiar resultado**. Os coeficientes ficam no endereço (`#a=1&b=-10&c=9`), para recarregar ou compartilhar.
- As raízes usam a forma numericamente estável da fórmula, que não perde algarismos quando b² é muito maior que 4ac, e um Δ que deveria ser 0 mas sobra resíduo do ponto flutuante é tratado como 0.
- `docs/quad.js` (cálculo, sem `eval`), `docs/bhaskara.js` (tela) e os testes `tests/bhaskara.test.js` e `tests/version.test.js`, que rodam no CI e no deploy.

### Fixed
- **Página desordenada ao abrir pela primeira vez** (Unidades de medida, e o mesmo valeria para qualquer página nova): a página vinha da rede, mas o `style.css` vinha do cache antigo do *service worker*, que ainda não tinha os estilos dela; só um CTRL+F5 ou "puxar para atualizar" arrumava. Agora:
  - CSS e JS são pedidos com a versão no endereço (`style.css?v=1.4.0`, e o deploy acrescenta o hash do commit), e o *service worker* só aceita o arquivo da mesma versão;
  - o novo `fresh.js` confere se o estilo carregado é da versão da página; se um cache antigo misturar versões, apaga esse cache e troca o estilo na hora, sem tela desordenada e sem precisar atualizar à mão;
  - o CI confere que a versão é a mesma em `config.js`, `sw.js`, `fresh.js`, `style.css` e nas páginas.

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
