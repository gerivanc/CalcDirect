<div align="center">

<a href="https://calc.gerivan.me/"><img src="docs/og-image.png" alt="CalcDirect: a calculadora do celular sem anúncios. Padrão e científica, até offline. Três celulares mostrando a calculadora nos temas rosa, verde e Matrix" width="900"></a>

# 🧮 CalcDirect

### *A calculadora do celular **sem anúncios**. Padrão e científica, abre em tela cheia, funciona até no modo avião e vem com 27 temas de cores.*

[![Usar agora](https://img.shields.io/badge/usar%20agora-calc.gerivan.me-6FDC74?style=for-the-badge&labelColor=0C1410)](https://calc.gerivan.me/)
[![CI](https://img.shields.io/github/actions/workflow/status/gerivanc/CalcDirect/ci.yml?branch=main&style=for-the-badge&label=testes&labelColor=0C1410)](https://github.com/gerivanc/CalcDirect/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/gerivanc/CalcDirect/deploy.yml?branch=main&style=for-the-badge&label=deploy&labelColor=0C1410)](https://github.com/gerivanc/CalcDirect/actions/workflows/deploy.yml)
<br>
[![Anúncios](https://img.shields.io/badge/anúncios-zero-FF5C8A?style=for-the-badge&labelColor=0C1410)](#-privacidade)
[![Offline](https://img.shields.io/badge/offline-sim-64B5F6?style=for-the-badge&labelColor=0C1410)](#-funcionalidades)
[![Temas](https://img.shields.io/badge/temas-27-FFB300?style=for-the-badge&labelColor=0C1410)](#-27-temas-de-cores)
[![PWA](https://img.shields.io/badge/PWA-instalável-E040FB?style=for-the-badge&labelColor=0C1410)](#-instalar-como-app)
[![CSP](https://img.shields.io/badge/CSP-sem%20unsafe--inline-6FDC74?style=for-the-badge&labelColor=0C1410)](#️-segurança-do-front-end)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-FFFFFF?style=for-the-badge&labelColor=0C1410)](LICENSE)

**🌐 Abrir a calculadora:** [**calc.gerivan.me**](https://calc.gerivan.me/) · **📲 Instalar:** abra no celular e toque em *Instalar app*

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [O problema que ele resolve](#-o-problema-que-ele-resolve)
3. [Demo ao vivo](#-demo-ao-vivo)
4. [Funcionalidades](#-funcionalidades)
5. [27 temas de cores](#-27-temas-de-cores)
6. [Como usar](#-como-usar)
7. [Instalar como app](#-instalar-como-app)
8. [Como as contas são feitas](#-como-as-contas-são-feitas)
9. [Estrutura do projeto](#️-estrutura-do-projeto)
10. [Rodando localmente](#️-rodando-localmente)
11. [Testes e GitHub Actions](#-testes-e-github-actions)
12. [Publicação no GitHub Pages](#️-publicação-no-github-pages)
13. [Segurança do front-end](#️-segurança-do-front-end)
14. [Privacidade](#-privacidade)
15. [CalcDirect vs. calculadoras com anúncio](#-calcdirect-vs-calculadoras-com-anúncio)
16. [Documentação do projeto](#-documentação-do-projeto)
17. [Contribuindo](#-contribuindo)
18. [Licença](#-licença)

---

## 📌 O que é

**CalcDirect** é uma calculadora gratuita, **padrão e científica**, que roda no navegador e se instala no celular como um aplicativo. Ela abre em tela cheia, funciona **sem internet** depois da primeira visita e não mostra **nenhum anúncio**.

- **Sem anúncios.** Nem banner, nem vídeo, nem tela cheia entre uma conta e outra.
- **Sem cadastro e sem servidor.** É um site estático no GitHub Pages, em HTML, CSS e JavaScript puros, sem framework e sem dependências.
- **Sem rastreamento.** Nenhum analytics, cookie, fonte ou script de terceiros. A CSP só deixa a página falar com o próprio site.
- **Offline de verdade.** Um *service worker* guarda o app no aparelho: no mercado sem sinal ou no modo avião, a conta sai do mesmo jeito.
- **Do seu jeito.** 27 temas de cores, claros e escuros, que ficam salvos no aparelho.

## 🎯 O problema que ele resolve

Você está no mercado, quer somar os itens do carrinho ou conferir um desconto, abre a calculadora do celular e... aparece um anúncio. Fecha, aparece outro. Muitos apps de calculadora gratuitos vivem de propaganda, e alguns ainda pedem permissões que uma calculadora não precisa.

O CalcDirect corta esse caminho:

- **abre direto no teclado**, em tela cheia, como a calculadora nativa do Android;
- **não depende de bloqueador de anúncios** nem de DNS filtrado, porque não tem anúncio para bloquear;
- **não pede permissão nenhuma**: nada de localização, contatos, câmera ou microfone;
- **funciona sem sinal**, depois de aberta uma vez.

## 🌐 Demo ao vivo

- 🚀 **Aplicação:** https://calc.gerivan.me/
- 📁 **Código-fonte:** https://github.com/gerivanc/CalcDirect/
- 🐛 **Reportar problema ou sugerir melhoria:** https://github.com/gerivanc/CalcDirect/issues/new/choose
- 📋 **Notas da versão:** [RELEASE.md](RELEASE.md) · **Histórico:** [CHANGELOG.md](CHANGELOG.md)
- 🔒 **Privacidade e Termos:** https://calc.gerivan.me/privacidade.html
- 👤 **Autor:** https://github.com/gerivanc/

## ✨ Funcionalidades

**Teclado padrão**

- As quatro operações, **porcentagem inteligente** (`200 + 10%` = `220`; `200 × 10%` = `20`), **C**, **⌫** e **±**.
- **( )** inteligente: decide sozinho se abre ou fecha o parêntese. Parênteses esquecidos são fechados ao tocar em **=**.
- **00** para digitar valores redondos mais rápido, e **vírgula decimal** com separador de milhar no padrão brasileiro (`1.250,75`).
- **Resultado ao vivo**: a prévia aparece embaixo da conta enquanto você digita.

**Modo científico** (toque em **•••**)

- `sin`, `cos`, `tan` e as inversas, em **graus (DEG)** ou **radianos (RAD)**.
- `ln`, `log`, `√`, `x²`, `xʸ`, `n!`, `1/x`, `|x|`, `π`, `e`, notação **EXP** e **Ans** (último resultado).
- **Hiperbólicas** `sinh`, `cosh`, `tanh` e as inversas; **raiz cúbica** `∛` e **raiz de qualquer índice** `ⁿ√x`; `10ˣ` e `eˣ`.
- **Resto da divisão** (`mod`), **arranjos** (`nPr`) e **combinações** (`nCr`).
- Teclas de dois números: digite o primeiro, toque na tecla e digite o segundo. `5 nPr 2` = `20`; `60 nCr 6` = `50.063.860`; `17 mod 5` = `2`; `3 ⁿ√ 27` = `3`.
- **Multiplicação implícita**: `2π` e `3(4+1)` funcionam como no papel.

**Conversor de unidades** (☰ → seção **Conversor**, no padrão da Calculadora do Windows)

- **28 grandezas e 349 unidades**: massa, volume, pressão, temperatura, comprimento, energia na forma de calor, tempo, mol (quantidade de matéria), área, velocidade, **aceleração**, potência, dados, **taxa de dados**, ângulo, força e momento, **frequência**, **densidade**, **vazão**, **consumo de combustível**, **viscosidade**, **corrente**, **tensão**, **resistência** e **carga elétrica**, **luminosidade**, **concentração** e **radioatividade**.
- **Não mistura o que não se converte**: vazão em volume e em massa, viscosidade dinâmica e cinemática, iluminância e luminância, g/L e mol/L, atividade e dose ficam em grupos separados.
- **Força e momento, para estruturas e obras**: força em N, daN, **kN**, MN, kgf, tf, lbf, kip e dina; momento em N·m, **kN·m**, MN·m, kN·cm, kgf·m, kgf·cm, tf·m, lbf·ft, lbf·in e kip·ft (gravidade padrão, g = 9,80665 m/s²). Força só converte em força e momento em momento: ao escolher kN·m no **De**, o **Para** mostra só unidades de momento.
- **Do Brasil e do mundo**: alqueire paulista e goiano, xícara e colheres no padrão brasileiro, cavalo-vapor, BTU/h do ar-condicionado, psi do calibrador, kWh da conta de luz, polegada da TV, KB × KiB, galão americano × inglês.
- **Converte na hora**, mostra a **regra de três passo a passo** (ou a fórmula, na temperatura) e o mesmo valor em todas as unidades.
- **Para aprender**: unidade-padrão do SI, relações entre as unidades e exemplos resolvidos em cada grandeza. No mol, converte para a quantidade de entidades e calcula o total de átomos de uma molécula.

**Programador** (☰ → **Programador**)

- **HEX, DEC, OCT e BIN** ao mesmo tempo; toque numa base para digitar nela.
- **QWORD, DWORD, WORD e BYTE** (64 a 8 bits, complemento de dois), **AND, OR, XOR, NAND, NOR, NOT**, deslocamento aritmético, lógico e rotação, `%` como resto e um **teclado de bits** para ligar e desligar cada bit.

**Representação gráfica** (☰ → **Representação gráfica**)

- Até **8 funções** coloridas (`x² − 4`, `2sin(x)`, `|x| − 3`…), com **arrastar, pinça e zoom**, **valores ponto a ponto**, **raízes** e **corte no eixo y**, radianos ou graus e **salvar como imagem**.

**Cálculo de data** (☰ → **Cálculo de data**)

- **Diferença entre datas** em anos, meses e dias, total de dias, semanas e **dias úteis com os feriados nacionais**; **adicionar ou subtrair** anos, meses e dias.

**Moeda** (☰ → Conversor → **Moeda**)

- **Mais de 160 moedas** com a cotação de referência do dia, os dois valores editáveis e **funcionamento offline** com a última cotação. As cotações são conferidas três vezes por dia (12h, 17h e à noite, horário de Brasília) pelo GitHub Actions e publicadas no próprio site: **o seu aparelho nunca fala com o serviço de cotações**. Cotações: [Rates By Exchange Rate API](https://www.exchangerate-api.com) e, para o real e 10 moedas, os boletins PTAX do Banco Central do Brasil (dados abertos, ODbL) quando são mais recentes.
- **Quatro operações no teclado** (÷ × − + =): digite `100 + 50 × 2` e veja o total já convertido, nos dois sentidos.

**Fórmula de Bhaskara** (☰ → **Bhaskara (2º grau)**)

- Três campos (**a**, **b**, **c**) com teclado numérico no celular e a equação montada enquanto você digita.
- **Δ, x₁ e x₂** com o **passo a passo**; para Δ < 0, as **raízes complexas**.
- **Gráfico da parábola**, vértice, valor mínimo/máximo, concavidade, soma e produto das raízes e forma fatorada.
- Resolve o **1º grau** quando a = 0, tem **exemplos prontos**, **histórico próprio** e **Copiar resultado**.

**Conforto**

- **Histórico** das últimas 50 contas (toque em **^** ou no relógio). Tocar num item reaproveita o resultado.
- **27 temas de cores**, com a barra do sistema do celular acompanhando a cor escolhida.
- **Teclado físico** no computador: números, `+ - * /`, `^`, `( )`, `%`, Enter, Backspace e Esc.
- **Copiar resultado** pelo menu **⋮**.
- **Retorno tátil** leve ao tocar (no Android).

**Por baixo do capô**

- **PWA instalável com convite próprio**: botão **Instalar** que abre a janela nativa no Android/Chrome/Edge e passo a passo no iPhone; ícones normais e *maskable*, tela cheia e modo retrato.
- **Offline-first**: *cache* versionado automaticamente a cada deploy.
- **Interpretador próprio**, sem `eval()`: nada do que você digita é executado como código.
- **CSP estrita** sem `unsafe-inline` e sem `unsafe-eval`, conferida pelo CI a cada *push*.
- **Testes automáticos** do motor de cálculo, dos temas, do conversor de unidades e da fórmula de Bhaskara antes de cada publicação.
- **Versão no endereço** de cada CSS/JS (`style.css?v=…`) e conferência pelo `fresh.js`: depois de uma atualização, nenhuma página abre com o estilo de outra versão.

## 🎨 27 temas de cores

<div align="center">
<img src="assets/temas.png" alt="Oito celulares lado a lado com a CalcDirect nos temas Verde clássico, Meia-noite, Rosa, Matrix, Laranja, Âmbar, Violeta e Escuro laranja" width="100%">
</div>

Toque em **⋮ → Tema** (ou **≡ → Temas de cores**): as 27 cores aparecem juntas num card só, sem precisar rolar. A cor fica salva no aparelho e já aparece ao abrir o app, sem piscar. Na primeira visita, a CalcDirect abre com o tema **Menta**.

| Claros (22) | | | |
| --- | --- | --- | --- |
| 🟩 Verde clássico | 🟩 Esmeralda | 🟩 **Menta (padrão)** | 🟩 Oliva |
| 🟦 Azul | 🟦 Azul-marinho | 🟦 Céu | 🟦 Petróleo |
| 🟪 Roxo | 🟪 Violeta | 🟪 Lavanda | 🩷 Rosa |
| 🩷 Chiclete | 🟥 Vermelho | 🟧 Coral | 🟧 Laranja |
| 🟨 Âmbar | 🟨 Mostarda | 🟫 Terracota | 🟫 Café |
| ⬛ Grafite | ⬛ Ardósia | | |

| Escuros (5) | |
| --- | --- |
| 🌙 Noite verde | 🌙 Meia-noite |
| 💻 Matrix | 💜 Cyber neon |
| 🌑 Escuro laranja | |

Os temas são gerados por [`tools/gen_themes.py`](tools/gen_themes.py) a partir de uma única lista, e o teste [`tests/themes.test.js`](tests/themes.test.js) garante que cada tema tem cor e amostra no CSS. Nos tons claros demais para texto (Âmbar, Mostarda, Laranja...), os símbolos das teclas usam uma versão mais escura da cor, para manter a leitura.

## 🚀 Como usar

1. Abra https://calc.gerivan.me/ (ou o app instalado).
2. Digite a conta: a prévia do resultado aparece embaixo, em cinza.
3. Toque em **=** para fechar a conta e guardá-la no histórico.
4. Precisa de funções científicas? Toque em **•••**. Para trocar entre graus e radianos, use a tecla **DEG/RAD**.
5. Errou? **⌫** apaga o último caractere (ou a função inteira, como `sin(`); **C** limpa tudo.

| Você digita | Resultado | Por quê |
| --- | --- | --- |
| `2+3×4` | `14` | Multiplicação antes da soma |
| `200+10%` | `220` | Porcentagem do valor anterior |
| `200×10%` | `20` | 10% de 200 |
| `2^3^2` | `512` | Potência resolvida da direita para a esquerda |
| `−2^2` | `−4` | A potência vem antes do sinal |
| `sin(30` | `0,5` | Em graus; o parêntese fecha sozinho |
| `2π` | `6,28318530718` | Multiplicação implícita |
| `10^20` | `1E20` | Notação científica para valores enormes |

A metodologia completa, com todas as regras e limitações, está no [CALCDIRECTCALCULATION.md](CALCDIRECTCALCULATION.md).

## 📲 Instalar como app

A própria página convida: alguns segundos depois de abrir, aparece no rodapé o aviso **Instalar a CalcDirect**.

- **Android:** toque em **Instalar**. Se o navegador já liberou a instalação, abre a janela nativa (com prévias do app); se não, aparece o passo a passo do Chrome, Samsung Internet, Firefox ou Edge.
- **Windows, macOS e Linux (Chrome, Edge):** o aviso aparece quando o navegador libera a instalação; toque em **Instalar** e confirme.
- **iPhone/iPad (Safari):** toque em **Instalar** para ver o passo a passo: Compartilhar → **Adicionar à Tela de Início**.
- Fechou o aviso? Ele volta em 7 dias, e o item **Instalar app** fica sempre nos menus **≡** e **⋮**.

Depois de instalado, o CalcDirect abre em tela cheia, sem barra de endereço, e funciona offline.

## 🧠 Como as contas são feitas

O motor de cálculo fica em [`docs/core.js`](docs/core.js): um **analisador descendente recursivo** escrito para o projeto, que lê a expressão símbolo a símbolo e respeita a precedência:

```
expressão  →  termo  ( (+ | −) termo )*
termo      →  unário ( (× | ÷ | implícita) unário )*
unário     →  (− | +) unário  |  potência
potência   →  pósfixo ( ^ unário )?          ← direita para a esquerda
pósfixo    →  primário ( ! | % )*
primário   →  número | π | e | Ans | função( expressão ) | ( expressão )
```

Os números usam a aritmética de ponto flutuante do navegador (IEEE 754, dupla precisão) e são exibidos com até **12 algarismos significativos**, o que elimina ruídos como `0,1 + 0,2 = 0,30000000000000004`. Detalhes, exemplos reais e limitações no [CALCDIRECTCALCULATION.md](CALCDIRECTCALCULATION.md).

## 🗂️ Estrutura do projeto

```
CalcDirect/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md            # modelo de relato de bug
│   │   ├── issue_template.md        # modelo de sugestão ou melhoria
│   │   └── config.yml               # desativa issue em branco e aponta segurança para o relato privado
│   ├── workflows/
│   │   ├── ci.yml                   # testes, sintaxe, CSP, cache offline e segredos a cada push/PR
│   │   ├── deploy.yml               # testa e publica a pasta docs/ no GitHub Pages
│   │   └── manual.yml               # verificação manual do site no ar (HTTPS, TLS, 404, security.txt)
│   └── dependabot.yml               # mantém as Actions atualizadas
│
├── assets/                          # imagens do README (não vão para o site)
│   ├── temas.png
│   └── seletor-de-temas.png
│
├── docs/                            # tudo o que vai para o ar
│   ├── .well-known/
│   │   └── security.txt             # contato de segurança (RFC 9116)
│   ├── .gitignore
│   ├── .nojekyll
│   ├── 404.html                     # "Essa conta não fecha"
│   ├── CNAME                        # calc.gerivan.me
│   ├── index.html                   # estrutura da calculadora (sem CSS/JS embutido)
│   ├── privacidade.html             # Política de Privacidade e Termos (gerada do .md)
│   ├── unidades.html                # conversor de unidades: 28 grandezas, 349 unidades
│   ├── bhaskara.html                # fórmula de Bhaskara: equação do 2º grau
│   ├── programador.html             # Programador: bases, palavras, bit a bit e deslocamentos
│   ├── prog.js / programador.js     # motor (BigInt, 64 bits) e tela do Programador
│   ├── grafico.html                 # Representação gráfica: gráfico + lista de funções
│   ├── graphcore.js / grafico.js    # analisador de f(x) sem eval e tela com canvas
│   ├── datas.html                   # Cálculo de data: diferença, dias úteis e soma de dias
│   ├── dates.js / datas.js          # motor (feriados nacionais, Páscoa) e tela
│   ├── moeda.html                   # Moeda: 160+ moedas, offline com a última cotação
│   ├── money.js / moeda.js          # motor (Intl pt-BR) e tela
│   ├── rates.json                   # cotações do dia (o deploy atualiza; esta é a cópia de reserva)
│   ├── style.css                    # visual e os 27 temas
│   ├── theme.js                     # lista de temas; carregado no <head> para não piscar
│   ├── config.js                    # configuração pública (sem segredos)
│   ├── core.js                      # motor de cálculo e formatação pt-BR
│   ├── ui.js                        # teclas, visor, histórico e menus
│   ├── units.js                     # unidades de medida: dados e conversões (sem eval)
│   ├── unidades.js                  # tela da página de unidades
│   ├── picker.js                    # painel de escolha de unidade e moeda (busca, ✕ e Voltar)
│   ├── quad.js                      # equação do 2º grau: Δ, raízes, vértice (sem eval)
│   ├── bhaskara.js                  # tela da página de Bhaskara (gráfico em SVG, histórico)
│   ├── fresh.js                     # confere se o CSS é da mesma versão da página
│   ├── app.js                       # eventos, teclado físico, temas e service worker
│   ├── sw.js                        # service worker (offline-first)
│   ├── site.webmanifest             # PWA
│   ├── favicon.svg / favicon.ico / favicon-96x96.png
│   ├── apple-touch-icon.png         # 180 px
│   ├── icon-192.png / icon-512.png  # ícones do app (normal e maskable)
│   ├── og-image.png                 # 1200x630, prévia ao compartilhar o link
│   ├── robots.txt
│   └── sitemap.xml
│
├── tests/
│   ├── core.test.js                 # motor de cálculo, formatação e erros
│   ├── themes.test.js               # cada tema tem cor e amostra no CSS
│   ├── bhaskara.test.js             # fórmula de Bhaskara: Δ, raízes, complexas, 1º grau e precisão
│   ├── version.test.js              # versão igual em config, sw, fresh, CSS e páginas
│   ├── ui.test.js                   # digitação: aperta todas as teclas do index.html
│   ├── units.test.js                # conversor: 28 grandezas, conversões de referência e leitura pt-BR
│   ├── prog.test.js                 # Programador: bases, estouro, bit a bit e deslocamentos
│   ├── graph.test.js                # gráfico: funções de x, domínio, raízes e grade
│   ├── dates.test.js                # datas: diferença, soma, Páscoa, feriados e dias úteis
│   └── money.test.js                # moeda: rates.json, conversão e formatação pt-BR
│
├── tools/
│   ├── gen_themes.py                # gera theme.js + bloco de temas do style.css
│   ├── build_privacidade.py         # gera docs/privacidade.html a partir do .md
│   ├── update_rates.mjs             # baixa as cotações do dia no deploy (nunca no aparelho)
│   └── bcb.mjs                      # lê os boletins PTAX do Banco Central
│
├── .gitignore
├── CALCDIRECTCALCULATION.md         # metodologia de cálculo
├── CHANGELOG.md                     # histórico de versões (Keep a Changelog + SemVer)
├── CONTRIBUTING.md                  # como contribuir: ambiente, padrões, CSP e testes
├── LICENSE
├── PRIVACIDADE-E-TERMOS.md          # Política de Privacidade e Termos de Uso
├── README.md
├── RELEASE.md                       # notas da versão atual
└── SECURITY.md                      # como relatar vulnerabilidades
```

## 🛠️ Rodando localmente

Não há build nem dependências para o site.

```bash
git clone https://github.com/gerivanc/CalcDirect.git
cd CalcDirect
python3 -m http.server 8000 -d docs
```

Abra http://localhost:8000. Prefira o servidor local a abrir o arquivo direto (`file://`), para o manifesto, os ícones e os scripts carregarem como no ar. O *service worker* só é registrado em HTTPS, então localmente a calculadora funciona normalmente, mas sem o modo offline.

## 🧪 Testes e GitHub Actions

Rode os mesmos testes do CI (precisa de **Node.js 18+**):

```bash
node tests/core.test.js     # motor de cálculo
node tests/ui.test.js       # digitação (todas as teclas da tela)
node tests/themes.test.js   # temas
node tests/units.test.js    # conversor de unidades
node tests/bhaskara.test.js # fórmula de Bhaskara
node tests/version.test.js  # versão única
node tests/prog.test.js     # Programador
node tests/graph.test.js    # Representação gráfica
node tests/dates.test.js    # Cálculo de data
node tests/money.test.js    # Moeda
```

| Workflow | Quando roda | O que faz |
| --- | --- | --- |
| [`ci.yml`](.github/workflows/ci.yml) | *push* e *pull request* na `main` | Testes do núcleo e dos temas, sintaxe dos `.js`, manifest, arquivos do cache offline, CSP sem `unsafe-*` e sem código inline, ausência de `eval` e de segredos no `config.js` |
| [`deploy.yml`](.github/workflows/deploy.yml) | *push* em `docs/` ou `tests/` e todo dia às 12:07, 17:07 e 22:17 de Brasília (15:07, 20:07 e 01:17 UTC) | Roda os testes de novo, versiona o *cache* com o hash do commit e publica no GitHub Pages · três vezes por dia publica as cotações da Moeda e, quando a fonte traz cotação nova, grava a reserva `rates.json` no repositório (o que também evita que o GitHub desligue o agendamento por inatividade) |
| [`manual.yml`](.github/workflows/manual.yml) | Manual (aba **Actions → Verificar site no ar**) | Confere HTTP 200 em todos os arquivos, 404 próprio, CSP no ar, redirecionamento HTTP→HTTPS, validade do certificado TLS e do `security.txt` |

## ☁️ Publicação no GitHub Pages

1. Envie os arquivos para o branch `main`.
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**. O workflow `deploy.yml` publica a pasta `docs/`.
3. Em **Custom domain**, informe `calc.gerivan.me` e marque **Enforce HTTPS**.
4. No DNS do domínio, crie o registro `CNAME calc → gerivanc.github.io`.
5. Depois do deploy, rode **Actions → Verificar site no ar** para conferir tudo de uma vez.

O `deploy.yml` usa `include-hidden-files: true` para publicar a pasta `.well-known/`, que ficaria de fora por começar com ponto.

## 🛡️ Segurança do front-end

O GitHub Pages não deixa definir cabeçalhos HTTP próprios. Por isso a política de segurança vai no `<head>` de cada página, como `<meta http-equiv="Content-Security-Policy">`:

| Diretiva | Valor | Efeito |
| --- | --- | --- |
| `default-src` | `'none'` | Bloqueia tudo que não for liberado abaixo |
| `script-src` | `'self'` | Só roda os arquivos `.js` do próprio site; nenhum `<script>` embutido nem `onclick=""` |
| `style-src` | `'self'` | Só aplica o `style.css`; nenhum `<style>` embutido nem `style=""` |
| `connect-src`, `worker-src`, `manifest-src` | `'self'` | *Service worker*, *cache* e manifesto só do próprio domínio |
| `img-src` | `'self' data:` | Ícones do próprio site |
| `base-uri`, `form-action`, `object-src` | `'none'` | Impede troca de `<base>`, envio de formulário e plugins |
| `upgrade-insecure-requests` | — | Força HTTPS |

Como não há código embutido, **não é preciso recalcular hashes** ao editar o CSS ou o JavaScript: basta mantê-los nos arquivos `.css` e `.js`. O CI barra qualquer `<script>` sem `src`, `<style>`, `style=""`, `on*=""`, `unsafe-inline`, `unsafe-eval`, `eval(` ou `new Function(`.

Outras camadas: `referrer` `no-referrer`, histórico renderizado com `textContent` (nunca `innerHTML` com dados), entrada limitada a 1.000 caracteres e `security.txt` (RFC 9116).

## 🔒 Privacidade

A [Política de Privacidade e Termos de Uso](https://calc.gerivan.me/privacidade.html) completa está no site (menu **≡ → Privacidade e Termos**) e no arquivo [`PRIVACIDADE-E-TERMOS.md`](PRIVACIDADE-E-TERMOS.md). Em resumo:

- As contas são feitas no seu aparelho. **Nada é enviado** ao autor ou a terceiros.
- O histórico, o Ans, o modo, a unidade de ângulo, o tema e a resposta ao convite de instalação ficam no `localStorage` **do seu navegador**, e você apaga quando quiser (**⋮ → Limpar histórico** ou limpando os dados do site).
- Sem cookies, sem anúncios, sem analytics, sem fontes ou scripts de terceiros.

## 🆚 CalcDirect vs. calculadoras com anúncio

| | App de calculadora comum | CalcDirect |
| --- | --- | --- |
| Anúncios | Banners e vídeos | ❌ Nenhum |
| Permissões pedidas | Às vezes rede, armazenamento, ID de publicidade | Nenhuma |
| Funciona offline | Depende | ✅ Sim |
| Rastreadores | Comuns | ❌ Nenhum |
| Código aberto e auditável | Raramente | ✅ MIT |
| Temas de cores | Poucos ou pagos | ✅ 27, grátis |
| Instalar | Loja de apps | Direto do navegador (PWA) |

## 📚 Documentação do projeto

| Arquivo | O que tem |
|---|---|
| [`RELEASE.md`](RELEASE.md) | Notas da versão atual, requisitos, instalação local, uso e como publicar uma nova versão |
| [`CHANGELOG.md`](CHANGELOG.md) | Histórico de mudanças (Keep a Changelog + SemVer) |
| [`CALCDIRECTCALCULATION.md`](CALCDIRECTCALCULATION.md) | Metodologia de cálculo: gramática, precedência, porcentagem, funções, formatação, exemplos e limitações |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Como contribuir: ambiente, padrões de código, CSP, temas e testes |
| [`SECURITY.md`](SECURITY.md) | Como relatar vulnerabilidades e o modelo de segurança |
| [`PRIVACIDADE-E-TERMOS.md`](PRIVACIDADE-E-TERMOS.md) | Política de Privacidade e Termos de Uso (LGPD), também em [calc.gerivan.me/privacidade.html](https://calc.gerivan.me/privacidade.html) |
| [Modelos de *issue*](https://github.com/gerivanc/CalcDirect/issues/new/choose) | Relato de bug e sugestão ou melhoria |

## 🤝 Contribuindo

Contribuições são bem-vindas! Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir um *pull request*.

Toda *issue* parte de um modelo, porque as *issues* em branco estão desativadas:

| Modelo | Quando usar |
| --- | --- |
| [🐛 Relato de bug](https://github.com/gerivanc/CalcDirect/issues/new?template=bug_report.md) | Conta com resultado errado, tecla que não funciona, tema que não salva, problema no app instalado |
| [💡 Sugestão ou melhoria](https://github.com/gerivanc/CalcDirect/issues/new?template=issue_template.md) | Novas funções, novos temas, visual, acessibilidade ou documentação |
| [📋 Todos os modelos](https://github.com/gerivanc/CalcDirect/issues/new/choose) | Tela de escolha, com os links de segurança e de contato |

Os arquivos dos modelos ficam em [`.github/ISSUE_TEMPLATE/`](https://github.com/gerivanc/CalcDirect/tree/main/.github/ISSUE_TEMPLATE).

- 🔐 Falhas de segurança: siga o [SECURITY.md](SECURITY.md) e relate de forma privada, sem abrir *issue* pública.
- ✉️ Dúvidas: [ask@gerivan.me](mailto:ask@gerivan.me).

## 📄 Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para os detalhes.

---

**CalcDirect - A calculadora sem anúncios** - some o carrinho, não os anúncios © 2026 - Gerivan Costa dos Santos
