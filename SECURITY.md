# Security Policy - CalcDirect

## ✅ Versões suportadas

O CalcDirect é uma aplicação estática, publicada no GitHub Pages. Apenas a versão
publicada no domínio oficial recebe correções.

| Versão | Suporte | Observação |
| --- | --- | --- |
| Última versão publicada | ✅ | https://calc.gerivan.me/ |
| Cópias antigas ou forks | ❌ | Sem suporte |

**Nota:** o app instalado (PWA) se atualiza sozinho: a cada deploy, o *cache* offline recebe uma versão nova. Se algo parecer desatualizado, feche e abra o app com internet.

## 🛡️ Modelo de segurança

- **Content-Security-Policy** em `<meta>`: `default-src 'none'`, `script-src 'self'`, `style-src 'self'`, sem `unsafe-inline` e sem `unsafe-eval`.
- **Nenhum código embutido** no HTML (`<script>`, `<style>`, `style=""`, `on*=""`): o CI bloqueia o deploy se encontrar.
- **Interpretador próprio** para as contas, sem `eval()` nem `new Function()`.
- **Sem terceiros**: nenhum script, fonte, analytics ou anúncio externo.
- **Dados só no aparelho**: histórico, Ans, modo, ângulo e tema ficam no `localStorage` do navegador e nunca são enviados.
- **`referrer` `no-referrer`**, HTTPS obrigatório e `security.txt` (RFC 9116).
- **Dependabot** mantém as GitHub Actions atualizadas.

## 🛡️ Boas práticas para o usuário

- Use um navegador atualizado (Chrome, Firefox, Edge, Safari).
- Confirme que você está no endereço oficial, `https://calc.gerivan.me`, com HTTPS ativo.
- Instale o app a partir do endereço oficial, nunca de links encurtados ou desconhecidos.
- Confira por outro meio resultados usados em decisões financeiras, médicas ou de engenharia.

## 🚨 Reportando uma vulnerabilidade

Relate de forma **privada** por um destes canais:

- **GitHub Security Advisories:** https://github.com/gerivanc/CalcDirect/security/advisories/new
- **E-mail:** [ask@gerivan.me](mailto:ask@gerivan.me)

Inclua:

- Passos para reproduzir
- Navegador, versão e aparelho
- Impacto e funcionalidade afetada

Consideramos relevantes problemas como:

- Execução de código no navegador (XSS) pelo teclado, pelo histórico ou pelo armazenamento local
- Contorno da CSP ou carregamento de recurso de terceiros
- Vazamento de dados do usuário para fora do aparelho
- *Service worker* servindo conteúdo de outra origem

**Prazos esperados:**

- Confirmação de recebimento: 48 horas
- Avaliação inicial: 7 dias úteis
- Correção: assim que possível, conforme a gravidade
- Divulgação pública: coordenada com quem reportou, após a correção

Não divulgue a falha publicamente antes da correção.

Problemas que **não** são de segurança (conta com resultado errado, tecla que não funciona, erro de visual) devem ir pelo modelo [Relato de bug](https://github.com/gerivanc/CalcDirect/issues/new?template=bug_report.md).

## 📚 Recursos adicionais

- 🌐 Site: https://calc.gerivan.me/
- 📁 Repositório: https://github.com/gerivanc/CalcDirect/
- 🔐 security.txt (RFC 9116): https://calc.gerivan.me/.well-known/security.txt
- 🔒 Privacidade e Termos: https://calc.gerivan.me/privacidade.html
- [OWASP Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)
- [Documentação do GitHub Pages](https://docs.github.com/pages)
