# Arquitetura e funcionamento

## Objetivo

Acompanhar orientandos de TCC e PI: cadastro, progresso, encontros, demandas, bancas e produções. Cadastro, execução da orientação e produção científica são entidades distintas; concluir uma demanda não conclui um TCC e aprovar uma defesa não publica um artigo.

## Componentes

`dashboard-orientacoes-tcc.html` contém interface, estilos, dados iniciais e lógica. `index.html` é cópia de entrada. Funções globais renderProjects, renderMeetings, renderDemandas, renderPapers e renderReviews apresentam os respectivos estados em memória. Filtros e contagens derivam desses estados, não são registros independentes.

Dados embutidos permitem abrir o painel sem rede. localStorage contém alterações por origem e navegador. A planilha compartilhada fornece cadastro, reuniões (`reunioes-registro`) e demandas (`demandas-registro`) por CSV; o Apps Script recebe gravações. `google-apps-script.gs` é a referência local, não uma prova do código em produção. A aba "Revisões de TCC (Banca)" (`initialReviews` / `REVISOES_WEBAPP_URL`, classe `admin-only`) exibe apenas metadados públicos e aponta para um Web App Apps Script separado ("Somente eu") ligado a uma planilha privada.

## Fluxo

HTML → dados iniciais → alterações locais → renderização. Leitura CSV → mesclagem → nova renderização. Edição → memória + localStorage → POST Apps Script → planilha. A resposta opaca do POST não confirma o último passo.

Login Google e o bloco de acesso direto de contingência controlam apenas apresentação (filtro no navegador). Isso não protege informações já entregues no HTML ou CSV nem substitui autorização no servidor. Produções em papersData e várias configurações ainda não têm sincronização compartilhada.

## Pontos de entrada no código

- unlockDashboard: sessão e primeira carga (renderProjects, renderMeetings, renderDemandas, renderPapers, renderReviews, loadMeetingsFromSheet e loadDemandasFromSheet para orientador e estudante).
- parseCsvAndUpdate: atualização cadastral (preserva `nivel` cadastrado em initialStudents; IDs de alunos novos começam após o maior ID existente).
- syncStudentSelects / selectStudentOption: acrescentam às listas de seleção (login direto, reuniões, demandas e filtros) os orientandos carregados que não têm opção fixa no HTML, e selecionam a opção correspondente aceitando rótulos abreviados.
- parseMeetingsCsvAndUpdate: mesclagem das reuniões (com `sameStudentName`) e preservação de checklists locais.
- parseDemandasCsvAndUpdate: leitura remota de `demandas-registro` (com validação de cabeçalho e mesclagem por ID sem apagar localStorage).
- getStudentBancaObs / saveBancaObs: consulta (com aviso de divergência entre rascunho local e remoto) e edição de parecer.
- readStoredArray / readStoredObject / normalizeDemandStatus / matchesStudentName: leitura tolerante, estados canônicos das demandas e associação normalizada.
- doPost no Apps Script: ações e escrita remota.

Consultar os contratos antes de alterar a prioridade das fontes; um cache antigo pode conter trabalho ainda não sincronizado.
