# Contribuindo com o CalcDirect

Obrigado pelo interesse em contribuir com o **🧮 CalcDirect**! Este guia explica como colaborar, seja corrigindo um bug, criando um tema de cores, sugerindo uma função ou melhorando a documentação. Toda ajuda é bem-vinda.

---

## 📌 Primeiros passos

1. **Leia a documentação**:
   - O [README.md](https://github.com/gerivanc/CalcDirect/blob/main/README.md) traz a visão geral do projeto e a política de segurança do front-end.
   - O [CALCDIRECTCALCULATION.md](https://github.com/gerivanc/CalcDirect/blob/main/CALCDIRECTCALCULATION.md) mostra, por dentro, como as contas são feitas: gramática, precedência, porcentagem, funções, formatação e limitações.
   - O [RELEASE.md](https://github.com/gerivanc/CalcDirect/blob/main/RELEASE.md) descreve a versão atual, e o [CHANGELOG.md](https://github.com/gerivanc/CalcDirect/blob/main/CHANGELOG.md), o histórico.

2. **Prepare o ambiente**:
   - Clone o repositório:
     ```bash
     git clone https://github.com/gerivanc/CalcDirect.git
     cd CalcDirect
     ```
   - Você precisa de **Python 3** (servidor local e geradores em `tools/`) e **Node.js 18+** (testes). O site não tem dependências npm nem pip; só o gerador da página de privacidade usa `pip install markdown`.
   - Sirva o site localmente:
     ```bash
     python3 -m http.server 8000 -d docs
     # abra http://localhost:8000/
     ```

3. **Siga os padrões de código**:
   - **HTML, CSS e JavaScript puros**, sem framework, sem bundler e sem dependências de terceiros.
   - **CSP estrita** (`script-src 'self'; style-src 'self'`): nada de `<script>` sem `src`, `<style>`, `style=""`, `onclick=""` ou outro atributo de evento, nada de `eval` ou `new Function`. Estilo novo vai no `docs/style.css`; comportamento novo, nos arquivos `.js`. O CI bloqueia o que fugir disso.
   - **Cada arquivo tem um papel**: `core.js` faz contas (sem acesso à página, testável no Node), `ui.js` cuida de estado, teclas, visor e histórico, `app.js` liga eventos, temas e o *service worker*, `theme.js` aplica o tema no `<head>`.
   - **Texto na tela sempre com `textContent`**, nunca `innerHTML` com dados do usuário ou do armazenamento.
   - **Nenhum dado sai do aparelho**: sem `fetch` para terceiros, cookies ou analytics. O `localStorage` só guarda histórico, Ans, modo, ângulo e tema, com o prefixo `calc.`.
   - **Nada de segredos no `config.js`**: ele é público e o CI procura padrões de chaves e tokens.
   - Comentários de código em português, curtos e só onde explicam o “porquê”.

4. **Diretrizes da versão web** (`docs/`):
   - Use as variáveis de cor do `:root` (`--g`, `--gd`, `--gt`, `--on`, `--bg`, `--key`, `--disp`, `--surf`, `--line`, `--ink`, `--dim`) em vez de cores soltas, para tudo funcionar nos 27 temas.
   - O público inclui quem não é técnico e abre no celular: alvos de toque com 44 px ou mais, textos curtos e mensagens de erro que dizem o que fazer.
   - Respeite `prefers-reduced-motion`: animações novas precisam de versão parada.
   - Arquivo novo no `docs/`? Inclua em `REQUIRED_ASSETS` ou `OPTIONAL_ASSETS` do `sw.js` (o CI confere se existem) e na lista do `manual.yml`.
   - Mudou o comportamento de uma conta? Atualize `tests/core.test.js` e o `CALCDIRECTCALCULATION.md`.
   - Mudou o ícone? Gere de novo `favicon.svg`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`, `icon-192.png` e `icon-512.png`, mantendo a arte na zona segura de 80% para o ícone *maskable*.

### 🎨 Criando ou ajustando um tema

1. Edite a lista `LIGHT` ou `DARK` em `tools/gen_themes.py`.
2. Rode `python3 tools/gen_themes.py`: ele reescreve `docs/theme.js` e o bloco entre `/* ===== TEMAS` e `FIM DOS TEMAS ===== */` no `docs/style.css`. Não edite esse bloco à mão.
3. Em temas claros com cor muito clara, informe a quinta coluna (`gt`), uma versão mais escura da cor para os símbolos das teclas, mantendo contraste de pelo menos 3:1 com o branco.
4. Rode `node tests/themes.test.js` e confira o tema no navegador, no modo padrão e no científico.

### 🔒 Política de privacidade

O texto fica em `PRIVACIDADE-E-TERMOS.md`. Depois de editar, gere a página do site:

```bash
pip install markdown
python3 tools/build_privacidade.py
```

---

## 🤝 Como contribuir

1. **Faça um fork do repositório**:
   - No GitHub: [CalcDirect](https://github.com/gerivanc/CalcDirect/).
   - Clone o seu fork:
     ```bash
     git clone https://github.com/<seu-usuario>/CalcDirect.git
     ```

2. **Crie um ramo**:
   ```bash
   git checkout -b feature/nome-da-melhoria
   ```

3. **Faça as alterações** nos arquivos certos (veja a estrutura no [README](https://github.com/gerivanc/CalcDirect#️-estrutura-do-projeto)).

4. **Teste as alterações**:
   - Rode os testes do CI:
     ```bash
     node tests/core.test.js
     node tests/themes.test.js
     ```
   - Teste no navegador: janela do tamanho de celular, teclado físico (números, Enter, Backspace, Esc) e console sem erros nem violação de CSP.
   - Confira as contas da tabela de exemplos do `CALCDIRECTCALCULATION.md`, os dois modos, DEG/RAD, o histórico e pelo menos um tema claro e um escuro.
   - Abra um endereço inexistente para conferir a `404.html`.

5. **Faça commit e push**:
   ```bash
   git commit -m "Adiciona: descreva a mudança"
   git push origin feature/nome-da-melhoria
   ```

6. **Abra um Pull Request**:
   - Em [CalcDirect](https://github.com/gerivanc/CalcDirect/), crie o pull request a partir do seu ramo.
   - Cite a *issue* relacionada (ex.: “Corrige #12”) e descreva o que mudou.
   - O workflow **CI** roda sozinho no pull request: ele precisa ficar verde.

---

## 🐛 Relatando bugs

- Use o modelo [Relato de bug](https://github.com/gerivanc/CalcDirect/blob/main/.github/ISSUE_TEMPLATE/bug_report.md).
- Informe a expressão digitada, o resultado exibido e o esperado, o modo, DEG/RAD, o tema, o navegador e o aparelho.
- Não publique valores reais de salários, saldos ou dados de clientes: use números de exemplo.

---

## 💡 Sugerindo recursos

- Use o modelo [Sugestão ou melhoria](https://github.com/gerivanc/CalcDirect/blob/main/.github/ISSUE_TEMPLATE/issue_template.md).
- Explique o caso de uso: em que situação você usou o CalcDirect e o que faltou.

---

## 🔒 Vulnerabilidades de segurança

- Siga o [SECURITY.md](https://github.com/gerivanc/CalcDirect/blob/main/SECURITY.md) e relate de forma privada.
- Não divulgue a falha publicamente antes da correção.

---

## 📬 Contato

Dúvidas ou ajuda: [ask@gerivan.me](mailto:ask@gerivan.me).

Obrigado por ajudar a melhorar o **CalcDirect**! 🧮🚀

---

#### Copyright © 2026 Gerivan Costa dos Santos
