<div align="center">

<img src="docs/favicon.svg" alt="" width="72" height="72">

# Política de Privacidade e Termos de Uso

**CalcDirect** · Versão 1.1 · Última atualização: 23 de dezembro de 2026

[![Página no site](https://img.shields.io/badge/ler%20no%20site-calc.gerivan.me%2Fprivacidade-6FDC74?style=for-the-badge&labelColor=0C1410)](https://calc.gerivan.me/privacidade.html)

</div>

---

> Este arquivo tem o mesmo texto da página [calc.gerivan.me/privacidade.html](https://calc.gerivan.me/privacidade.html) (arquivo [`docs/privacidade.html`](docs/privacidade.html)), gerada a partir dele por `tools/build_privacidade.py`. 

## 📌 Em 30 segundos

- As contas que você faz **são calculadas só no seu aparelho**. Nada é enviado para o autor nem para ninguém.
- O histórico, o último resultado (Ans), o modo, a unidade de ângulo, o tema e a sua resposta ao convite de instalação ficam **salvos só no seu navegador**, para você não perdê-los ao fechar o app. Você apaga tudo quando quiser.
- **Não há cadastro, cookies, anúncios nem estatísticas de acesso.**
- As **cotações da Moeda** são baixadas três vezes por dia pelo servidor de publicação do CalcDirect e entregues pelo próprio site. **Seu aparelho nunca fala com os serviços de cotações** (veja a seção 6).
- O CalcDirect é uma ferramenta de apoio: confira resultados importantes antes de usá-los em decisões financeiras, médicas, de engenharia ou legais.

## 📑 Nesta página

1. [Quem responde pelo CalcDirect](#01-quem-responde-pelo-calcdirect)
2. [Leis que se aplicam](#02-leis-que-se-aplicam)
3. [O que acontece com as suas contas](#03-o-que-acontece-com-as-suas-contas)
4. [O que fica salvo no seu aparelho](#04-o-que-fica-salvo-no-seu-aparelho)
5. [O que o CalcDirect não coleta](#05-o-que-o-calcdirect-não-coleta)
6. [Hospedagem e serviços de terceiros](#06-hospedagem-e-serviços-de-terceiros)
7. [Seus direitos (LGPD)](#07-seus-direitos-lgpd)
8. [Crianças e adolescentes](#08-crianças-e-adolescentes)
9. [Segurança](#09-segurança)
10. [Regras de uso](#10-regras-de-uso)
11. [Código aberto e marcas](#11-código-aberto-e-marcas)
12. [Precisão, garantias e responsabilidade](#12-precisão-garantias-e-responsabilidade)
13. [Mudanças, disponibilidade e encerramento](#13-mudanças-disponibilidade-e-encerramento)
14. [Contato](#14-contato)
15. [Legislação e foro](#15-legislação-e-foro)

---

## 01. Quem responde pelo CalcDirect

O **CalcDirect** é um projeto independente e de código aberto, mantido por **Gerivan Costa dos Santos**, pessoa física, no Brasil. O site fica em [calc.gerivan.me](https://calc.gerivan.me/) e todo o código pode ser lido em [github.com/gerivanc/CalcDirect](https://github.com/gerivanc/CalcDirect/).

Este documento reúne, num só lugar, a **Política de Privacidade** (o que acontece com as informações) e os **Termos de Uso** (as regras para usar o site e o app instalado). Ao usar o CalcDirect, você declara que leu e aceita o que está aqui. Se não concordar, basta não usar.

## 02. Leis que se aplicam

Este documento segue a legislação brasileira, principalmente a **Lei Geral de Proteção de Dados** (LGPD, Lei nº 13.709/2018), o **Marco Civil da Internet** (Lei nº 12.965/2014) e, quando couber, o **Código de Defesa do Consumidor** (Lei nº 8.078/1990).

O CalcDirect foi construído com a ideia de **privacidade desde a concepção**: em vez de coletar dados e protegê-los depois, ele simplesmente não coleta.

## 03. O que acontece com as suas contas

Tudo o que você digita no teclado da calculadora é processado **dentro do seu próprio navegador**, por um interpretador de expressões escrito para este projeto. Ele não usa `eval()` e não executa como código nada do que você digita: só entende números, operadores e as funções da tela.

Nenhuma conta, resultado ou tecla pressionada é enviada pela internet. Não existe servidor nem banco de dados do CalcDirect.

### Copiar resultado

A opção **Copiar resultado** apenas *coloca* o número exibido na área de transferência do seu aparelho, quando você pede. O CalcDirect nunca lê o que já estava lá.

### Instalar como app

O convite **Instalar a CalcDirect** usa o recurso de instalação do próprio navegador (Chrome, Edge, Samsung Internet) ou mostra o passo a passo do Safari. A instalação é feita pelo sistema do aparelho, sem loja de apps, sem cadastro e sem nenhuma permissão extra.

### Funcionamento offline

Na primeira visita, o navegador guarda uma cópia dos arquivos do próprio site (páginas, estilos, scripts e ícones) para que a calculadora abra mesmo sem internet. Essa cópia contém **só o código do site**, nunca as suas contas.

## 04. O que fica salvo no seu aparelho

Para a calculadora lembrar de você entre uma visita e outra, o CalcDirect guarda no armazenamento local do navegador (`localStorage`), **somente no seu aparelho**:

| Item | Para que serve |
| --- | --- |
| Histórico das últimas 50 contas | Rever e reaproveitar contas anteriores |
| Último resultado (Ans) | Usar o resultado anterior numa conta nova |
| Modo (padrão ou científica) | Abrir no mesmo modo da última vez |
| Unidade de ângulo (graus ou radianos) | Manter a sua escolha nas funções trigonométricas |
| Tema de cores | Abrir com a cor que você escolheu |
| Data em que você tocou em “Agora não” no convite de instalação | Não repetir o convite por 7 dias |
| Funções digitadas na Representação gráfica e a unidade de ângulo dela | Reabrir o gráfico como você deixou |
| Base, tamanho da palavra e tipo de deslocamento do Programador | Abrir o Programador com as suas preferências |
| Par de moedas escolhido na Moeda (por exemplo, dólar → real) | Abrir a Moeda com as suas moedas |
| Cópia das cotações do dia (arquivo `rates.json`, guardado pelo modo offline) | Converter moedas mesmo sem internet |

Esses dados **não saem do aparelho**, não são lidos pelo autor e não são compartilhados. Para apagá-los:

- **Só o histórico:** menu **⋮ → Limpar histórico**.
- **Tudo:** nas configurações do navegador, apague os dados do site `calc.gerivan.me`, ou desinstale o app.

Se você usa o navegador em modo anônimo, nada disso sobrevive ao fechamento da janela.

## 05. O que o CalcDirect não coleta

- ❌ Cadastro, login, nome, e-mail ou senha
- ❌ Cookies
- ❌ Ferramentas de estatística, rastreadores, pixels ou anúncios
- ❌ Suas contas, resultados ou o que você digita
- ❌ Sua localização, câmera, microfone, contatos ou fotos
- ❌ O conteúdo que já estava na sua área de transferência
- ❌ Dados de pagamento: o CalcDirect é gratuito

Essa promessa é reforçada por uma regra técnica: a política de segurança da página (CSP) **só permite conexões com o próprio site**. Não há script, fonte ou serviço de terceiros carregado, e o navegador bloquearia qualquer tentativa de enviar dados para outro endereço. Isso vale também para a Moeda: as cotações chegam pelo próprio `calc.gerivan.me` (seção 6).

## 06. Hospedagem e serviços de terceiros

### GitHub Pages (hospedagem)

O site é hospedado gratuitamente pelo **GitHub Pages**, da GitHub, Inc. Como acontece com qualquer site na internet, ao abrir a página seu navegador se comunica com os servidores do GitHub, que podem registrar dados técnicos de acesso, como o endereço IP, por motivos de segurança e funcionamento. Esses registros ficam com o GitHub, seguem a [declaração de privacidade do GitHub](https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement) e podem ser processados fora do Brasil. O mantenedor do CalcDirect não tem acesso a eles.

Depois que o app está guardado para uso offline, a calculadora funciona sem precisar falar com o GitHub; o navegador só volta a consultar o site para buscar atualizações.

### Cotações de moedas (ExchangeRate-API)

A **Moeda** precisa das cotações do dia, que vêm da internet, enquanto o CalcDirect proíbe o seu aparelho de se conectar a outros sites. A solução foi separar as duas coisas:

1. **Três vezes por dia** (às 12h, às 17h e à noite, horário de Brasília), o processo de publicação do CalcDirect (GitHub Actions, no servidor do GitHub, não no seu aparelho) consulta o serviço de acesso aberto **ExchangeRate-API** (`open.er-api.com`) e os dados abertos do **Banco Central do Brasil** (boletins PTAX, `olinda.bcb.gov.br`) e grava as cotações de referência num arquivo do próprio site, o [`rates.json`](https://calc.gerivan.me/rates.json).
2. A página **Moeda** lê só esse arquivo, em `calc.gerivan.me`. **Seu aparelho nunca se conecta aos serviços de cotações**: eles não recebem o seu endereço IP, os valores que você converte nem as moedas que você escolhe. A conversão é feita no seu aparelho.
3. Sem internet, a Moeda usa a última cópia do `rates.json` guardada pelo modo offline e avisa que a cotação pode não ser a do dia.

As cotações são de **referência** (média de mercado), publicadas uma vez por dia pela ExchangeRate-API e, nos dias úteis, até o começo da tarde pelo Banco Central (real e 10 moedas; vale a mais recente), e servem para estimativas. Bancos, operadoras de cartão e casas de câmbio aplicam *spread*, IOF e tarifas: confira o valor final com eles antes de fechar uma operação. Conforme os termos do serviço, a página Moeda mostra a atribuição [Rates By Exchange Rate API](https://www.exchangerate-api.com), e o arquivo `rates.json` existe só para as conversões do próprio CalcDirect, não como serviço de dados para terceiros.

### Links externos

O menu tem links para o GitHub e para esta política. Ao abrir links de outros sites, você passa a seguir as regras de privacidade de cada um. A página não envia o endereço de origem (`no-referrer`).

## 07. Seus direitos (LGPD)

A LGPD, no artigo 18, garante a você, entre outros, os direitos de confirmar se seus dados são tratados, acessá-los, corrigi-los, pedir a eliminação e saber com quem foram compartilhados. No CalcDirect, eles funcionam assim:

- **Acesso e confirmação:** o mantenedor não recebe nenhum dado seu. O que existe está no seu aparelho, e você vê o histórico tocando em **^** ou no ícone de relógio.
- **Correção:** apague e refaça a conta a qualquer momento.
- **Eliminação:** use **⋮ → Limpar histórico**, apague os dados do site no navegador ou desinstale o app.
- **Compartilhamento:** nenhum. A única empresa que pode ver dados técnicos de acesso é a da hospedagem (GitHub, seção 6). Os serviços de cotações não recebem nada do seu aparelho.

Para dados técnicos guardados pelo GitHub, o pedido deve ser feito diretamente a ele. Para qualquer dúvida sobre o CalcDirect, use o contato da seção 14.

## 08. Crianças e adolescentes

O CalcDirect pode ser usado por estudantes e não coleta, de forma intencional, dados de ninguém. O uso por menores de 18 anos deve ter o acompanhamento dos pais ou responsáveis. Em provas e avaliações, siga sempre as regras da escola sobre o uso de calculadoras.

## 09. Segurança

O site usa conexão criptografada (HTTPS), uma política de segurança de conteúdo rígida, sem `unsafe-inline` nem `unsafe-eval`, que só permite rodar o código do próprio site, e nenhum script de terceiros. A cada mudança, testes automáticos conferem a lógica de cálculo, a CSP e a ausência de segredos no código. Como o código é aberto, qualquer pessoa pode conferir o que ele faz.

A segurança do seu aparelho, porém, depende de você: mantenha o sistema e o navegador atualizados, use bloqueio de tela e evite extensões de origem duvidosa. O mantenedor não tem como responder por problemas causados por aparelhos invadidos, extensões maliciosas do navegador ou acesso físico de outras pessoas ao seu dispositivo.

Encontrou uma falha? Siga a [política de segurança](https://github.com/gerivanc/CalcDirect/blob/main/SECURITY.md) ou o [security.txt](https://calc.gerivan.me/.well-known/security.txt) e relate de forma privada.

## 10. Regras de uso

O CalcDirect existe para facilitar contas do dia a dia, estudos e trabalho. Ao usá-lo, você se compromete a **não**:

- atrapalhar o funcionamento do site, por exemplo com acessos automatizados abusivos;
- tentar explorar falhas de segurança sem relatá-las de forma responsável (seção 9);
- publicar cópias modificadas usando o nome ou a identidade visual do CalcDirect para enganar outras pessoas;
- usar o site para violar a lei ou os direitos de outras pessoas.

## 11. Código aberto e marcas

O código do CalcDirect é distribuído sob a [Licença MIT](https://github.com/gerivanc/CalcDirect/blob/main/LICENSE): você pode usar, estudar, copiar, modificar e redistribuir, inclusive em projetos comerciais, desde que mantenha o aviso de copyright e a própria licença.

A licença vale para o código. O nome “CalcDirect”, o ícone e a identidade visual identificam este projeto; se você publicar uma versão modificada, use outro nome e outra identidade para que ninguém confunda as duas. Marcas de terceiros citadas aqui, como GitHub, pertencem aos seus titulares.

## 12. Precisão, garantias e responsabilidade

O CalcDirect é oferecido de graça, **no estado em que se encontra** e conforme estiver disponível. Ele usa a aritmética de ponto flutuante do navegador (padrão IEEE 754, dupla precisão) e exibe até 12 algarismos significativos. Por isso:

- resultados muito grandes ou muito pequenos aparecem em notação científica (ex.: `1E20`);
- contas com muitas casas decimais podem ter pequenos arredondamentos na última casa;
- fatoriais acima de 170! aparecem como `∞`, e divisões por zero são recusadas.

Na **Moeda**, as cotações são de referência e podem estar defasadas (atualização diária, ou a última cópia guardada quando você está sem internet); não incluem *spread*, IOF nem tarifas. No **Cálculo de data**, os dias úteis descontam só os feriados nacionais: feriados estaduais, municipais e pontos facultativos (como o Carnaval) não entram. No **Programador**, os números são inteiros de até 64 bits e estouram “dando a volta”, como nas linguagens de programação.

Os detalhes estão no [CALCDIRECTCALCULATION.md](https://github.com/gerivanc/CalcDirect/blob/main/CALCDIRECTCALCULATION.md). **Confira resultados importantes** por outro meio antes de usá-los em decisões financeiras, fiscais, médicas, de engenharia ou jurídicas.

Dentro do que a lei permite, o mantenedor não responde por:

- erros de digitação ou de interpretação do resultado;
- decisões tomadas com base em resultados não conferidos;
- perda do histórico ao limpar os dados do navegador ou trocar de aparelho;
- falhas ou mudanças no navegador ou no GitHub Pages, ou períodos em que o site estiver fora do ar.

Nada neste documento afasta direitos que a lei garante a você e que não podem ser renunciados, como os previstos no Código de Defesa do Consumidor, quando ele se aplicar.

## 13. Mudanças, disponibilidade e encerramento

Este documento pode ser atualizado para acompanhar novos recursos ou mudanças na lei. A data no topo sempre mostra a versão em vigor, e todo o histórico de mudanças fica público no [repositório do projeto](https://github.com/gerivanc/CalcDirect/commits/main/PRIVACIDADE-E-TERMOS.md). Se uma mudança alterar a forma como seus dados são tratados, ela será destacada no topo desta página.

O CalcDirect pode ser modificado, pausado ou encerrado a qualquer momento. Como ele não guarda nada seu fora do seu aparelho, um eventual encerramento não deixa dados para trás. E, por ser código aberto, qualquer pessoa pode continuar usando uma cópia própria.

## 14. Contato

- **Dúvidas sobre privacidade, estes termos ou o projeto:** [ask@gerivan.me](mailto:ask@gerivan.me)
- **Falhas de segurança (relato privado):** [GitHub Security Advisories](https://github.com/gerivanc/CalcDirect/security/advisories/new)
- **Bugs e sugestões:** [modelos de issue no GitHub](https://github.com/gerivanc/CalcDirect/issues/new/choose)

O e-mail acima também é o canal para pedidos relacionados à LGPD.

## 15. Legislação e foro

Este documento é regido pelas leis da República Federativa do Brasil. Qualquer conflito será resolvido no foro do domicílio do usuário, quando a lei assim garantir, ou, nos demais casos, no foro da comarca de Rondonópolis, Mato Grosso.

---

#### Copyright © 2026 Gerivan Costa dos Santos
