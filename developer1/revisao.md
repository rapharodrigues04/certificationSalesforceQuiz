# Platform Developer I • Revisão dos simulados

A numeração corresponde ao painel de cada simulado. A coluna **Banco** indica a posição no JSON, contando a partir de 1. As letras se referem às alternativas de cada versão. Quando o texto mudou, a mesma letra pode ter outro significado. Esta revisão técnica usa a documentação pública da Salesforce e não representa um gabarito oficial.

A questão 14 do simulado 2 ilustra por que vale conferir o texto. As letras A e D foram mantidas, mas as duas alternativas antigas diziam que 150 operações ultrapassavam o limite. Compare com a questão 1 do simulado 4, que tenta 500 operações.

## Referências para estudar

- Em Apex, consulte [limites por transação](https://developer.salesforce.com/docs/platform/apex-dev/references/apex-dev/apex-gov-limits.html), [operações DML](https://trailhead.salesforce.com/content/learn/modules/apex_database/apex_database_dml) e [monitoramento e encadeamento de Queueable](https://developer.salesforce.com/docs/platform/apex-dev/references/apex-dev/apex-queueing-jobs.html).
- Para LWC, veja [comunicação entre componentes](https://developer.salesforce.com/blogs/2021/05/inter-component-communication-patterns-for-lightning-web-components) e [chamadas imperativas](https://developer.salesforce.com/docs/platform/lwc/guide/apex-call-imperative.html).
- Para Flow, confira [ações Apex](https://developer.salesforce.com/docs/platform/apex-dev/references/apex-dev/apex-classes-annotation-invocablemethod.html), [erros personalizados](https://help.salesforce.com/s/articleView?id=platform.flow_ref_elements_custom_error.htm&language=en_US) e [depuração](https://help.salesforce.com/s/articleView?id=platform.flow_considerations_troubleshooting.htm&language=en_US&type=5).
- Para implantação e automação, veja [change sets](https://help.salesforce.com/s/articleView?id=sf.changesets.htm&language=en_US&type=5) e [organização de triggers](https://architect.salesforce.com/docs/architect/decision-guides/guide/record-triggered.html).

## Simulado 1

Questão | Banco | Antes | Agora | Texto alterado | Explicação
---:|---:|---|---|---|---
4 | 4 | C, D, E | **A, D, E** | Enunciado | Os níveis de log são cumulativos. FINE inclui DEBUG e os níveis menos detalhados. É possível configurar trace flags para usuários, classes e triggers. Logs de sistema ficam disponíveis por 24 horas.
8 | 8 | C, D | **A, C** | — | A Bulk API permite importar grandes volumes dentro da capacidade da org. Developer e Developer Pro têm cotas diferentes. O Data Import Wizard roda no navegador.
9 | 9 | A, B | **B** | Enunciado | Apex Jobs exibe execuções de métodos futuros. A Flex Queue gerencia jobs de Batch Apex em espera.
14 | 14 | B, C, D | **A, C, E** | — | Change sets transferem metadados entre orgs relacionadas com conexão de implantação. O destino aplica o conjunto como uma transação. Os valores dos registros de Custom Settings ficam de fora.
21 | 21 | A, D | **C, D** | — | O pai pode definir uma propriedade pública ou chamar um método público do filho. Em LWC, ambos usam @api. Eventos são o caminho usual do filho para o pai.
22 | 22 | B | **C** | Enunciado | Na Developer Console, a aba Tests tem o painel Overall Code Coverage com o percentual de cada classe.
24 | 24 | B, C, D | **B, C, D** | Alternativas | ltng:require evita carregar o mesmo script duas vezes, respeita a ordem declarada e chama afterScriptsLoaded quando os scripts estão prontos.
25 | 25 | D | **D** | Enunciado | Crie o Contact primeiro. Use o ID retornado por Create Records no Update Records que já atualiza a Opportunity.
27 | 27 | A | **C** | — | Um valor padrão pode ser apagado. Marcar o campo como obrigatório na definição impede salvar em branco inclusive via API.
28 | 28 | B | **C** | — | Cada Account guarda uma referência ao endereço. Várias contas podem apontar para o mesmo registro de Global Address.
35 | 35 | A, C | **C** | Enunciado, Alternativas | O caminho agendado parte da mudança para Waiting on customer. Configure a entrada na condição e o envio seis horas depois.
37 | 37 | B | **A** | Enunciado | O controlador de lista padrão usa recordSetVar e permite selecionar uma visualização com filterId.
38 | 38 | B | **B** | Enunciado, Alternativas | O controlador adiciona os erros à página e apex:pageMessages mostra o conjunto de mensagens.
41 | 41 | A | **A** | Enunciado, Alternativas | Para usar @wire, o método Apex precisa de @AuraEnabled(cacheable=true). Em uma chamada imperativa, o cache é opcional.
44 | 44 | B, D | **C, D** | — | Consulte Apex Jobs ou use o ID retornado por System.enqueueJob para buscar AsyncApexJob. A Flex Queue é específica de Batch Apex.
45 | 45 | B | **D** | — | O Flow chama uma ação Apex com @InvocableMethod, que consulta o sistema externo e devolve os pedidos para a tela. Apex REST exporia uma API de entrada.
52 | 52 | A, B, C | **A, C, E** | Enunciado, Alternativas | Approval Processes, regras de workflow legadas e flows após salvar oferecem uma ação nativa de mensagem de saída.
58 | 58 | B, C | **A, B** | — | Cada execução de execute começa com novos limites. Alguns são maiores no contexto assíncrono. O construtor usa os limites da transação que o chamou.
60 | 60 | D | **D** | Enunciado | Em um relacionamento mestre-detalhe personalizado, Allow reparenting permite trocar o mestre de um detalhe existente.

## Simulado 2

Questão | Banco | Antes | Agora | Texto alterado | Explicação
---:|---:|---|---|---|---
3 | 63 | A, B | **A, B** | Alternativas | Na implantação com todos os testes locais, a cobertura é agregada para a meta de 75%. Cada trigger também precisa de alguma cobertura.
6 | 66 | C | **A** | Alternativas | A ausência de Name provoca DmlException. O catch registra o erro no log e a conta não é criada.
9 | 69 | C | **C** | Alternativas | No Aura, lightning:flow incorpora o fluxo. O componente LWC correspondente usa outra sintaxe.
14 | 74 | A, D | **A, D** | Enunciado, Alternativas | O update está fora do if e executa 150 vezes. Isso atinge o limite nos dois contextos. A 151ª operação lançaria LimitException. Em produção, prefira um único update de uma lista.
15 | 75 | B, D, E | **A, B, D** | Alternativas | A exceção personalizada herda de Exception, pode implementar interfaces e precisa ter nome terminado em Exception.
19 | 79 | A, D | **A, B** | Alternativas | Um número estável e único identifica o pedido. O upsert usa o External ID para atualizar o registro correspondente ou inserir um novo.
27 | 87 | A, B | **A, B** | Alternativas | Prefira SOQL estático com variável vinculada. Para esse literal de texto concatenado, String.escapeSingleQuotes protege as aspas simples.
29 | 89 | A, D, E | **A, C, D** | Alternativas | O LWC pode usar SVG, arquivos de conteúdo e recursos estáticos. Bibliotecas de terceiros precisam ser compatíveis com o ambiente de execução.
32 | 92 | C | **A** | Enunciado | O SOQL é executado uma vez. Com um update por Lead, a 151ª instrução DML excede o limite antes de atingir 10 mil linhas de DML.
36 | 96 | D | **D** | Enunciado | Consulte todos os Leads de uma vez usando WHERE Id IN :leadIds. Uma consulta por ID pode esgotar o limite de SOQL.
38 | 98 | B | **D** | Enunciado | O componente de entrevistas pausadas na Home permite localizar e retomar fluxos quando configurado.
40 | 100 | A, C | **A, C** | Enunciado, Alternativas | O comando upsert bulk carrega registros em massa. O import tree lê arquivos JSON com registros relacionados. Query e export tree extraem dados.
43 | 103 | B, C | **B, C** | Enunciado, Alternativas | Com as duas relações configuradas para exigir leitura e gravação, o usuário precisa desse acesso nos dois mestres. A exigência depende da configuração de cada relação.
57 | 117 | A | **A** | Enunciado | FIND com IN NAME FIELDS pesquisa nomes e RETURNING seleciona os objetos e campos. Buscar pelo nome da empresa relacionada exigiria outros filtros.

## Simulado 3

Questão | Banco | Antes | Agora | Texto alterado | Explicação
---:|---:|---|---|---|---
5 | 125 | B, D, E | **C, D, E** | Enunciado, Alternativas | Para chamar Apex diretamente como ação do Flow, exponha um método static, public ou global com @InvocableMethod. Para callouts, indique callout=true na anotação.
17 | 137 | D | **B** | — | Para gravar dados, use @AuraEnabled e uma chamada imperativa. cacheable=true exige uma operação de leitura.
18 | 138 | A | **D** | Enunciado, Alternativas | Queueable permite dividir os pedidos em grupos, fazer um callout por pedido e encadear o próximo job. Cada execução recebe novos limites.
23 | 143 | B, D | **A, D** | — | O Screen Flow orienta o vendedor e chama uma ação invocável que devolve os dados do ERP. Um método futuro não retorna dados à tela.
24 | 144 | A, B | **A, B** | Enunciado, Alternativas | Uma regra com PRIORVALUE(StageName) ou um trigger com Trigger.oldMap distingue uma oportunidade já fechada da atualização que a fecha.
27 | 147 | B, D | **B, C** | Enunciado, Alternativas | Use uma chamada imperativa para métodos sem cacheable=true e para controlar o momento exato da chamada em um clique.
29 | 149 | B, C | **B, C** | Alternativas | Limits.getCpuTime() ajuda a acompanhar a CPU. Um savepoint permite reverter alterações após uma falha recuperável. Ele não recupera uma transação que excedeu um limite.
32 | 152 | A, D, E | **A, D, E** | Alternativas | O @wire exige @AuraEnabled(cacheable=true). O método pode preparar o resultado em memória, mas não pode gravar alterações.
35 | 155 | A | **A** | Alternativas | As regras de atribuição de Case avaliam critérios como Origin e definem o proprietário. Guardar o nome em um campo de texto não altera OwnerId.
36 | 156 | A | **D** | — | Cada desenvolvedor precisa de um ambiente isolado com os metadados de produção. A Developer Sandbox copia essa configuração. Uma Full Sandbox também copia os dados de negócio, que o cenário não exige.
41 | 161 | B | **D** | — | O evento inicial é a criação da Opportunity. Um flow após salvar pode criar a Task com WhatId da oportunidade e OwnerId do proprietário.
43 | 163 | B, C | **C, D** | Alternativas | Antes da exclusão, um trigger pode usar addError ou um flow pode usar Custom Error para bloquear a operação.
45 | 165 | C | **D** | Enunciado | MVC separa dados, interface e controle. Agile e Waterfall descrevem processos de desenvolvimento.
47 | 167 | A, B, C | **B, C, E** | Enunciado, Alternativas | A ação dinâmica abre o LWC. A permissão personalizada controla a disponibilidade e o componente verifica a permissão e escolhe os campos conforme a função.
48 | 168 | C | **B** | — | Havia cinco contas. Apenas insert myAccount grava outra. O laço adiciona nove objetos à lista em memória, sem inserir a lista. Total de seis.
51 | 171 | B, C | **B, D** | Alternativas | Pausar ou executar Wait encerra a depuração. No modo rollback as alterações na transação são desfeitas. Em outros tipos de fluxo, verifique se esse modo está ativo.
52 | 172 | B | **B** | Enunciado | O before insert recebe a coleção em Trigger.new. O validador pode chamar addError nos registros inválidos antes da gravação.
54 | 174 | B | **B** | Enunciado, Alternativas | O primeiro insert preenche o Id do objeto. A segunda tentativa reutiliza esse Id e falha. Se a exceção escapar, a primeira inserção também é desfeita.

## Simulado 4

Questão | Banco | Antes | Agora | Texto alterado | Explicação
---:|---:|---|---|---|---
1 | 181 | D | **C** | Enunciado | A 151ª instrução insert excede o limite de 150 e a transação inteira é desfeita. Nenhuma das 500 contas fica gravada.
6 | 186 | D | **D** | Enunciado | A Salesforce CLI permite executar uma implantação por script em um pipeline. Change sets também permitem implantações manuais entre orgs relacionadas.
12 | 192 | B | **B** | Enunciado | Com a classe compilada na versão 66.0 e chamada por outra classe Apex, a ausência de uma declaração mantém o contexto de compartilhamento do chamador. Na versão 67.0 ou posterior, o padrão é with sharing. Use inherited sharing se quiser tornar a herança explícita.
13 | 193 | A | **B** | — | Um pipeline pode chamar sf apex run test para executar testes e obter os resultados automaticamente.
15 | 195 | C | **C** | Enunciado | Ao informar Order_Number__c no upsert, o Apex usa esse External ID para localizar registros existentes. Sem o campo, usa o Id do Salesforce.
16 | 196 | D | **B** | — | No before insert ainda não existe uma versão anterior. Trigger.old é null. Os registros a inserir ficam em Trigger.new.
26 | 206 | B | **B** | Alternativas | SOSL pesquisa vários objetos com FIND e devolve uma lista de listas, uma por objeto em RETURNING. O termo ACME dispensa curingas.
29 | 209 | B, D | **B, D** | Alternativas | throw lança a exceção com ou sem mensagem. Apenas instanciar a classe não a lança. Strings em Apex usam aspas simples.
34 | 214 | A, D | **A, C** | Enunciado | Um trigger por objeto centraliza os eventos e delega o processamento a classes auxiliares.
40 | 220 | B | **B** | Alternativas | A consulta parte de Contact, filtra pelo pai com Account.Industry e busca os filhos pela relação Job_Applications__r.
