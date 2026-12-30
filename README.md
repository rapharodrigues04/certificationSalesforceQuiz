# Simulados de certificações Salesforce

Criei este projeto para estudar para as certificações Salesforce e compartilhar os simulados com pessoas próximas. Hoje são **1.768 questões em 30 simulados**, distribuídos entre oito certificações.

## Certificações disponíveis

| Certificação | Questões | Simulados | Meta de aprovação |
| --- | ---: | ---: | ---: |
| [Advanced Administrator](advadministrator/) | 249 | 4 | 68% |
| [Agentforce Specialist](agentforce/) | 289 | 5 | 73% |
| [Data Cloud Consultant](datacloud/) | 107 | 2 | 65% |
| [Business Analyst](ba/) | 366 | 6 | 72% |
| [Revenue Cloud Consultant](revenue/) | 165 | 3 | 67% |
| [Platform Developer I](developer1/) | 220 | 4 | 68% |
| [Experience Cloud Consultant](experiencecloud/) | 181 | 3 | 65% |
| [Sales Cloud Consultant](salescloud/) | 191 | 3 | 69% |

O total de Business Analyst inclui as 56 questões do [Simulado 6](simulado6/), dedicado a *Process Mapping* e *User Stories*.

## Recursos dos simulados

- **Alternativas embaralhadas** a cada tentativa, com a ordem preservada durante a revisão.
- **Correção imediata** para questões com uma ou várias respostas corretas, com explicações quando disponíveis.
- **Painel de desempenho** com acertos, erros, questões pendentes e percentual de aproveitamento.
- **Índice de perguntas** para navegar pelo simulado e identificar quais questões você acertou ou errou.
- **Revisão das respostas** ao final, começando pela primeira questão que você errou.
- **Realce de código** nos enunciados e nas alternativas de Platform Developer I.
- **Tema claro ou escuro** com a preferência salva no navegador.

**Atalhos de teclado** — Use `A` a `F` ou `1` a `6` para selecionar alternativas e `Enter` para confirmar ou avançar.

## Organização do projeto

O site usa HTML, CSS e JavaScript. Cada certificação tem uma pasta com sua página e um banco de questões em JSON. Todas compartilham a [lógica dos simulados](quiz.js), os [estilos](style.css) e o [controle de tema](theme.js).
