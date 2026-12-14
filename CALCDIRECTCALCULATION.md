# 🧮 Metodologia de cálculo do CalcDirect

Este documento explica, por dentro, como o **CalcDirect** transforma o que você digita em um resultado: a leitura da expressão, a ordem das operações, a porcentagem, as funções científicas, a formatação brasileira e os limites do ponto flutuante. Todos os exemplos foram gerados pela própria função `evaluate()` de [`docs/core.js`](docs/core.js) e estão cobertos pelos testes em [`tests/core.test.js`](tests/core.test.js).

---

# 🧱 Onde ficam os cálculos

| Arquivo | Função | Papel |
| --- | --- | --- |
| `docs/core.js` | `evaluate(expr, { deg, ans })` | Lê a expressão e devolve um número (ou lança um erro em português) |
| `docs/core.js` | `fmt(valor)` | Formata o resultado no padrão pt-BR |
| `docs/core.js` | `show(expr)` | Mostra a expressão do visor com vírgula e separador de milhar |
| `docs/core.js` | `fact(n)` | Fatorial |
| `docs/ui.js` | `press(tecla)` | Regras de digitação (o que cada tecla acrescenta ou apaga) |

O `core.js` **não acessa a página**: recebe texto e devolve número. Por isso ele roda igual no navegador e no Node, e pode ser testado fora do site.

Internamente a expressão usa **ponto** como separador decimal e os símbolos `× ÷ − ^ π √`. A vírgula e o separador de milhar existem só na tela.

---

# 🔤 Leitura da expressão (tokens)

A expressão é quebrada em *tokens*, da esquerda para a direita:

| Tipo | Exemplos | Observação |
| --- | --- | --- |
| Número | `12`, `0.5`, `.5`, `1.5E3`, `2E−4` | Um único ponto por número; `E` marca notação científica |
| Constante | `π`, `e`, `Ans` | `Ans` vale o último resultado obtido com **=** |
| Função | `sin cos tan asin acos atan ln log √ abs` | Sempre seguida de `(` |
| Operador | `+ − × ÷ ^` | |
| Pósfixo | `!`, `%` | Aplicados ao valor à esquerda |
| Agrupamento | `(`, `)` | |

Qualquer outro caractere gera o erro **“símbolo inválido”**. Não existe `eval()` nem `new Function()`: o texto nunca é executado como código JavaScript. Expressões com mais de 1.000 caracteres são recusadas.

---

# 📐 Ordem das operações

O analisador é **descendente recursivo**. Cada nível só chama o nível de prioridade maior:

```
expressão  →  termo  ( (+ | −) termo )*
termo      →  unário ( (× | ÷ | implícita) unário )*
unário     →  (− | +) unário  |  potência
potência   →  pósfixo ( ^ unário )?
pósfixo    →  primário ( ! | % )*
primário   →  número | π | e | Ans | função( expressão ) | ( expressão )
```

Da maior para a menor prioridade:

1. **Parênteses e funções**: `(…)`, `sin(…)`, `√(…)`
2. **Pósfixos**: `!` e `%`
3. **Potência** `^`, resolvida **da direita para a esquerda**: `2^3^2 = 2^9 = 512`
4. **Sinal** `−` na frente: `−2^2 = −(2^2) = −4` (para elevar o negativo, use `(−2)^2 = 4`)
5. **Multiplicação, divisão e multiplicação implícita**, da esquerda para a direita
6. **Soma e subtração**, da esquerda para a direita

### Multiplicação implícita

Quando um número, constante, função ou parêntese aparece logo depois de outro valor, o CalcDirect multiplica:

| Expressão | Lida como | Resultado |
| --- | --- | --- |
| `2π` | `2 × π` | `6,28318530718` |
| `3(4+1)` | `3 × (4+1)` | `15` |
| `2sin(30` | `2 × sin(30)` | `1` |

### Parênteses que faltam

Ao tocar em **=**, os parênteses abertos que faltam fechar são completados no fim: `sin(30` vira `sin(30)`. Parênteses fechados a mais geram **“expressão inválida”**.

---

# 💯 Porcentagem

O `%` divide o valor à esquerda por 100, **com uma exceção pensada para compras e descontos**:

| Expressão | Regra | Resultado |
| --- | --- | --- |
| `50%` | 50 ÷ 100 | `0,5` |
| `200×10%` | 200 × 0,10 | `20` |
| `200+10%` | 200 + (10% **de 200**) | `220` |
| `200−10%` | 200 − (10% **de 200**) | `180` |
| `200+3×10%` | 200 + 3 × 0,10 | `200,3` |

A porcentagem vira “porcentagem do valor anterior” **somente** quando o termo depois de `+` ou `−` é exatamente `número%`. Em qualquer outra combinação, `%` continua sendo ÷ 100. É o mesmo comportamento das calculadoras de mão.

---

# 🔬 Funções científicas

| Tecla | Função | Domínio / observação |
| --- | --- | --- |
| `sin cos tan` | seno, cosseno, tangente | Entrada em graus (**DEG**) ou radianos (**RAD**) |
| `sin⁻¹ cos⁻¹ tan⁻¹` | arco-seno, arco-cosseno, arco-tangente | Saída em graus ou radianos; `asin` e `acos` só aceitam −1 a 1 |
| `ln` | logaritmo natural | `ln(0)` = `−∞`; negativo dá **“indefinido”** |
| `log` | logaritmo na base 10 | Mesmo domínio do `ln` |
| `√` | raiz quadrada | Negativo dá **“indefinido”** |
| `x²`, `xʸ` | potência | `x²` acrescenta `^2` |
| `n!` | fatorial | Só inteiros de 0 a 170; acima disso, `∞` |
| `1/x` | inverso | Envolve a conta atual: `1÷(…)` |
| `\|x\|` | valor absoluto | |
| `EXP` | notação científica | `1.5E3` = `1.500` |
| `Ans` | último resultado | Guardado no aparelho |

Em **DEG**, os ângulos são convertidos com `x × π ÷ 180` antes de chamar `Math.sin`, `Math.cos` e `Math.tan`; as inversas convertem o resultado com `x × 180 ÷ π`.

---

# 🔤 Formatação exibida

O resultado passa por `fmt()`:

1. **Ruído do zero:** valores com módulo menor que `10⁻¹²` viram `0` (assim, `cos(90)` mostra `0` em vez de `6,1E−17`). No conversor de unidades isso é desligado com `fmt(v, { exato: true })`, porque valores minúsculos são legítimos (1 eV = `1,602176634E−19` J).
2. **Notação científica** quando o módulo é `≥ 10¹⁵` ou `< 10⁻⁹`: até 10 algarismos, sem zeros sobrando (`10^20` → `1E20`, `1÷10^10` → `1E−10`).
3. **Caso contrário**, até **12 algarismos significativos** (`1÷3` → `0,333333333333`), o que esconde o erro de representação binária (`0,1+0,2` → `0,3`).
4. **Padrão brasileiro:** vírgula decimal, ponto como separador de milhar e o sinal de menos tipográfico `−` (`−1.234.567,89`).
5. **Infinito:** `∞` ou `−∞`.

---

# ⌨️ Regras de digitação

Implementadas em `press()` (`docs/ui.js`):

| Situação | O que acontece |
| --- | --- |
| Dois operadores seguidos (`5+×`) | O segundo substitui o primeiro (`5×`) |
| `−` depois de operador (`5×−`) | Permitido: vira sinal negativo |
| Operador logo após um resultado | A conta continua a partir do resultado |
| Número logo após um resultado | Começa uma conta nova |
| Operador com o visor vazio | Usa o último resultado (Ans) |
| `0` seguido de outro dígito (`05`) | O zero à esquerda é removido (`5`) |
| Segunda vírgula no mesmo número | Ignorada |
| Vírgula com o visor vazio | Vira `0,` |
| **( )** | Fecha se houver parêntese aberto e o último caractere for número, `)`, `!`, `%`, `π` ou `e`; senão, abre |
| **±** | Troca o sinal do último número |
| **⌫** | Apaga um caractere, ou a função inteira (`sin(`, `Ans`) |

---

# 🧪 Exemplos reais

Saídas de `fmt(evaluate(…))`:

| Expressão | Ângulo | Resultado |
| --- | --- | --- |
| `2+3×4` | — | `14` |
| `(2+3)×4` | — | `20` |
| `2^3^2` | — | `512` |
| `−2^2` | — | `−4` |
| `(−2)^2` | — | `4` |
| `5!` | — | `120` |
| `200+10%` | — | `220` |
| `sin(30` | DEG | `0,5` |
| `sin(π÷6` | RAD | `0,5` |
| `cos(90` | DEG | `0` |
| `asin(0.5` | DEG | `30` |
| `√(2` | — | `1,41421356237` |
| `log(1000` | — | `3` |
| `ln(e^2` | — | `2` |
| `1÷3` | — | `0,333333333333` |
| `0.1+0.2` | — | `0,3` |
| `123456789×987654321` | — | `1,219326311E17` |
| `1.5E3` | — | `1.500` |
| `171!` | — | `∞` |

Erros, mostrados em vermelho abaixo do visor:

| Expressão | Mensagem |
| --- | --- |
| `1÷0` | divisão por zero |
| `(−1)!` ou `2.5!` | n! só para inteiros ≥ 0 |
| `√(−1` ou `asin(2` | indefinido |
| `1..2` | número inválido |
| `2×` | incompleto |
| `sin` | falta ( |

---

# 📏 Unidades de medida

A página **Unidades de medida** (`docs/unidades.html`) usa os dados e as funções de `docs/units.js`, testados em `tests/units.test.js`.

**Grandezas com fator fixo** (massa, volume, pressão, comprimento, energia, tempo e mol). Cada unidade guarda quanto vale 1 dela na unidade-base da grandeza, e a conversão é

```
resultado = valor × (fator de origem ÷ fator de destino)
```

arredondada a 15 algarismos significativos para limpar o ruído do ponto flutuante (o visor mostra 12). A tela explica a mesma conta como **regra de três**: se a unidade de destino é menor, multiplica (`1 kg ——— 1.000 g`; `x = 2,5 × 1.000`); se é maior, divide (`1 kg ——— 1.000.000 mg`; `x = 4 ÷ 1.000.000`).

| Grandeza | Unidades | Padrão do SI | Relações usadas |
|---|---|---|---|
| Massa | t, kg, g, mg | kg | 1 t = 1.000 kg; 1 kg = 1.000 g; 1 g = 1.000 mg |
| Volume | m³, L, dm³, mL, cm³ | m³ | 1 m³ = 1.000 L; 1 L = 1 dm³ = 1.000 mL; 1 cm³ = 1 mL |
| Pressão | atm, mmHg, cmHg, Pa, kPa | Pa | 1 atm = 101.325 Pa = 760 mmHg = 76 cmHg |
| Comprimento | km, m, dm, cm, mm | m | 1 km = 1.000 m; 1 m = 100 cm; 1 cm = 10 mm |
| Energia (calor) | J, kJ, cal, kcal | J | 1 cal = 4,184 J (caloria termoquímica) |
| Tempo | h, min, s | s | 1 h = 60 min; 1 min = 60 s |
| Mol | mol, entidades | mol | 1 mol = 6,02214076 × 10²³ entidades (Avogadro, valor exato no SI) |

**Temperatura** não tem fator fixo, porque as escalas começam em pontos diferentes. Tudo passa por kelvin: `K = °C + 273,15` e `°F = °C × 9 ÷ 5 + 32`. Valores abaixo do zero absoluto (0 K = −273,15 °C) são recusados.

**Mol e átomos.** Com o campo opcional “Átomos por molécula”, o total de átomos é `mol × 6,02214076 × 10²³ × átomos da fórmula` (ex.: 1 mol de H₂O, com 3 átomos por molécula, tem ≈ 1,81 × 10²⁴ átomos).

**Leitura do número digitado.** Aceita o padrão brasileiro: `2,5`, `1.250,75`, `1.250` (ponto de milhar), `−40` e notação `6,02E23`. Qualquer outro texto é recusado antes do cálculo.

**Arredondamentos.** Livros escolares costumam usar 1 cal = 4,18 J, K = °C + 273 e Avogadro = 6,02 × 10²³. A CalcDirect usa os valores exatos acima, por isso alguns resultados diferem nas últimas casas.

---

# 🔢 Fórmula de Bhaskara

A página **Bhaskara (2º grau)** (`docs/bhaskara.html`) usa as funções de `docs/quad.js`, testadas em `tests/bhaskara.test.js`.

Para `ax² + bx + c = 0`:

```
Δ = b² − 4·a·c
x = (−b ± √Δ) ÷ 2a        x₁ usa o "+", x₂ usa o "−"
```

| Caso | O que a tela mostra |
|---|---|
| Δ > 0 | duas raízes reais diferentes, x₁ e x₂ |
| Δ = 0 | uma raiz real dupla, x₁ = x₂ = −b ÷ 2a |
| Δ < 0 | sem raízes reais; as raízes complexas `−b ÷ 2a ± (√−Δ ÷ 2|a|)·i` |
| a = 0, b ≠ 0 | equação do 1º grau: x = −c ÷ b |
| a = b = 0 | `0 = 0` (qualquer x) ou `c = 0` falso (nenhum x) |

Exemplo: `x² − 10x + 9 = 0` → Δ = (−10)² − 4·1·9 = 100 − 36 = **64**, √Δ = 8, x₁ = (10 + 8) ÷ 2 = **9** e x₂ = (10 − 8) ÷ 2 = **1**.

**Precisão.** A fórmula escolar perde algarismos quando b² é muito maior que 4ac (em `−b + √Δ`, dois números quase iguais se cancelam). Por isso o cálculo usa a forma equivalente e estável: `q = −(b + sinal(b)·√Δ) ÷ 2`, com uma raiz `q ÷ a` e a outra `c ÷ q`. Em `x² − 10⁸x + 1 = 0`, a raiz pequena sai `1E−8` exata. O passo a passo continua mostrando a fórmula escolar.

**Δ quase zero.** Com decimais, o ponto flutuante pode deixar um resíduo em Δ (em `x² + 0,2x + 0,01`, Δ dá `6,9 × 10⁻¹⁸` em vez de 0). Quando `|Δ| ≤ 10⁻¹² × maior(b², |4ac|)`, Δ é tratado como 0.

**Também na tela:** vértice `V(−b ÷ 2a; −Δ ÷ 4a)`, concavidade (para cima se a > 0), ponto `(0; c)` no eixo y, soma `−b ÷ a` e produto `c ÷ a` das raízes (relações de Girard) e forma fatorada `a(x − x₁)(x − x₂)`.

**Por que JavaScript e não Python.** O CalcDirect é um site estático no GitHub Pages, que não roda Python no servidor. No navegador, Python exigiria baixar um interpretador inteiro (Pyodide, cerca de 10 MB) e liberar `wasm-unsafe-eval` na CSP, o que deixaria a página lenta, mais pesada offline e menos segura. O JavaScript roda nativo, offline e com a CSP estrita, e os resultados são os mesmos: os dois usam números de ponto flutuante IEEE 754 de 64 bits.

---

# 🚧 Limitações conhecidas

- **Precisão:** inteiros acima de `2⁵³` (≈ 9 × 10¹⁵) perdem exatidão, e o visor mostra 12 algarismos significativos. Para cálculos financeiros de grande valor, confira por outro meio.
- **Tangente perto de 90°:** `tan(90)` em graus não é infinito, mas um número enorme (≈ `1,6E16`), porque `π/2` não é representável exatamente.
- **Sem números complexos:** `√(−1)` dá **“indefinido”**.
- **Fatorial** só para inteiros; não há função gama.
- **Porcentagem relativa** só no formato `valor ± número%` (veja a tabela acima).
- O histórico guarda as últimas **50** contas.

---

# 🛡️ Notas de segurança

- O interpretador aceita apenas os *tokens* da tabela acima; qualquer outra coisa é recusada antes do cálculo.
- Nenhum texto digitado é executado como código, e o CI barra `eval(` e `new Function(` nos scripts.
- O histórico é mostrado com `textContent`, nunca com `innerHTML`.
- A API do núcleo é congelada (`Object.freeze`) e o teste confirma isso.

---

#### Copyright © 2026 Gerivan Costa dos Santos
