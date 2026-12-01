# Arquitetura e funcionamento

## Objetivo

Acompanhar orientandos de TCC e PI: cadastro, progresso, encontros, demandas, bancas e produções. Cadastro, execução da orientação e produção científica são entidades distintas; concluir uma demanda não conclui um TCC e aprovar uma defesa não publica um artigo.

## Componentes

`dashboard-orientacoes-tcc.html` contém interface, estilos, dados iniciais e lógica. `index.html` é cópia de entrada. Funções renderProjects, renderMeetings, renderDemandas e renderPapers apresentam os respectivos estados em memória. Filtros e contagens derivam desses estados, não são registros independentes.

Dados embutidos permitem abrir o painel sem rede. localStorage contém alterações por origem e navegador. A planilha compartilhada fornece cadastro e reuniões por CSV; o Apps Script recebe gravações. `google-apps-script.gs` é a referência local, não uma prova do código em produção.

## Fluxo

HTML → dados iniciais → alterações locais → renderização. Leitura CSV → mesclagem → nova renderização. Edição → memória + localStorage → POST Apps Script → planilha. A resposta opaca do POST não confirma o último passo.

Cadastro Google e seleção de perfil controlam apresentação. Isso não protege informações já entregues no HTML ou CSV. Produções em papersData e várias configurações ainda não têm sincronização compartilhada.

## Pontos de entrada no código

- unlockDashboard: sessão e primeira carga, incluindo reuniões para orientador e estudante.
- parseCsvAndUpdate: atualização cadastral.
- parseMeetingsCsvAndUpdate: mesclagem das reuniões e preservação de checklists locais.
- getStudentBancaObs / saveBancaObs: consulta e edição de parecer.
- readStoredArray / normalizeDemandStatus: leitura tolerante e estados canônicos das demandas.
- doPost no Apps Script: ações e escrita remota.

Consultar os contratos antes de alterar a prioridade das fontes; um cache antigo pode conter trabalho ainda não sincronizado.
