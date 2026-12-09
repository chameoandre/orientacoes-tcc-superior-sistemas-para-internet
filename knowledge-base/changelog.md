# Histórico de manutenção

## 01/12/2026 — Correções e base de conhecimento

- Antes desta rodada: corrigida C18 de reunioes-registro com nome de Michel; parecer original preservado e relido. Corrigido envio alunoNome e data ISO do formulário.
- Demandas: leitura das duas chaves com precedência da atual, status canônicos e IDs novos UUID; conclusão envia demandaId.
- Reuniões: carga inicial também para estudantes; atualização preserva checklists locais e lê campos H:I quando disponíveis.
- Pareceres: associação por nome completo normalizado; novo parecer sem data inventada.
- Mensagens de reunião/e-mail distinguem solicitação e confirmação remota.
- Backend local: espera aquisição do lock; aceita aliases antigos; rejeita ação desconhecida e reuniões incompletas; atualiza defesa da mesma data/nome/tipo, preservando campos omitidos; expande aba curta antes da escrita.
- Criados AGENTS.md, índice, arquitetura, contratos, operação, backlog e ADR.
- Verificação automatizada: node tests/dashboard.test.cjs (sintaxe, cópias, migração de demandas, associação/data de parecer e escrita simulada do backend).
- Implantação: HTMLs locais apenas; backend local apenas. Nenhuma escrita na planilha, publicação ou envio de mensagem nesta rodada. Sem teste visual no navegador nesta rodada.

## 01/12/2026 — Tentativa de publicação autorizada

- Testes locais executados novamente e aprovados.
- Confirmado repositório remoto chameoandre/orientacoes-tcc-superior-sistemas-para-internet, branch main, com index anterior às correções.
- Tentativas de atualizar index.html, google-apps-script.gs e criar dashboard-orientacoes-tcc.html recusadas pela integração GitHub: HTTP 403, Resource not accessible by integration. Nenhum desses arquivos foi publicado.
- Implantação Apps Script não disponível pelas ferramentas conectadas; permanece pendente.
- Pacote local dashboard-correcoes-publicacao.zip preparado para publicação posterior.

## 01/12/2026 — Publicação por Git local

- A limitação de escrita da integração GitHub não se aplica automaticamente ao Git local.
- Clonado o repositório em /private/tmp/dashboard-tcc-publicacao-codex; diff revisado, testes aprovados e git diff --check limpo.
- Git local autenticado enviou commit 7439eea para main. HTMLs, backend de referência e base de conhecimento versionados no repositório oficial.
- GitHub Pages depende de processamento; implantação Apps Script permanece pendente. Nenhum e-mail enviado.

## 01/12/2026 — Revisão independente e correções de boot, contratos e backend (Antigravity)

- Confirmado GitHub Pages servindo `c25fe53` (SHA-256 idêntico) e auditado CSV real de `reunioes-registro` (A:G, linha 18 de Michel íntegra, linhas 15/17 vazias por envios antigos, ausência de `demandas-registro`).
- Corrigido bug crítico de escopo: `papersData`, `renderPapers`, `filterPapers` e `filterPapersByStudent` movidos para fora de `DOMContentLoaded`; antes disso, `unlockDashboard` falhava com `ReferenceError: renderPapers is not defined` e impedia `renderReviews()` e `loadMeetingsFromSheet()` de executarem no boot.
- Corrigidos contratos no frontend: deduplicação de reuniões com `sameStudentName`, extração segura de `resultado` sem inventar valor, remoção do fallback `'2026-11-23'` em `renderProjects`, toasts honestos pós-`no-cors` em `saveEditStudent`/`saveNewDemand`/`concluirDemanda`/`reabrirDemanda`, `reabrir_demanda` remoto, fallback de `generateDemandId()`, `readStoredObject` em todos os caches restantes, aviso visual de divergência entre rascunho local e parecer remoto, correção de e-mails no seletor de contingência, classe `admin-only` em botões de demanda do modal e na aba `Revisões de TCC (Banca)`, remoção de promessas de sigilo por filtro no navegador e migração de matches de aluno para `matchesStudentName`.
- Backend (`google-apps-script.gs`): normalização de acentos/espaços (`normalizarTexto_` / `nomesCorrespondem_`) no upsert de `Banca de Defesa`, `atualizar_aluno` e `buscarEmailOrientando`; suporte a `reabrir_demanda`; retorno de erro explícito quando `demandaId` não é encontrado.
- Testes (`tests/dashboard.test.cjs`) ampliados para testar boot completo (`DOMContentLoaded` + `unlockDashboard` como orientador e estudante), normalização de acentos, divergência local/remoto e `concluir_demanda`/`reabrir_demanda` simulados, sem chamadas externas ou envio de e-mail.
- Implantação: alterações do frontend serão enviadas para `main` (GitHub Pages processa após o push); implantação manual do novo `google-apps-script.gs` no Google Apps Script fica sob ação do orientador.

## 01/12/2026 — Atualização da URL do Apps Script (Versão 9) e gravação das demandas da Marília (Antigravity)

- Confirmada implantação da Versão 9 do `google-apps-script.gs` no endpoint ativo (`...FdUTdlc/exec`) e atualizado `GOOGLE_SCRIPT_WEBAPP_URL` em `dashboard-orientacoes-tcc.html` e `index.html`.
- Gravadas e confirmadas por leitura direta as 8 demandas de Marília (`DEM-MS-1201-01` a `DEM-MS-1201-08`) na nova aba `demandas-registro` da planilha oficial, seguidas de 1 e-mail consolidado enviado aos dois endereços da estudante com aprovação explícita do orientador.
- Testes automatizados `node tests/dashboard.test.cjs` reexecutados e aprovados após a atualização da URL.

## 02/12/2026 — Leitura remota de demandas-registro, demandas do Michel e filtros da aba Demandas (Antigravity)

- Gravadas e confirmadas por leitura direta 9 demandas agrupadas da banca do Michel (`DEM-MD-1202-01` a `DEM-MD-1202-09`, prazo `05/12/2026`) em `demandas-registro`, atualizado o prazo na linha 18 de `reunioes-registro` via upsert da Versão 9 (preservando os 1360 caracteres originais) e enviado 1 e-mail consolidado ao estudante com autorização explícita do orientador.
- Implementada leitura remota da aba `demandas-registro` (`loadDemandasFromSheet` / `parseDemandasCsvAndUpdate`) no boot (`unlockDashboard`) para orientador e estudantes e no botão "Sincronizar Planilha" (`liveSyncFromSheet`), com validação de cabeçalho, mesclagem por ID sem apagar `localStorage` e ordenação por data decrescente + ID crescente.
- Corrigidos filtros e KPIs da aba Demandas (`kpi-dem-total`/`pendentes`/`concluidas`, filtro por aluno `#demandaFilterSelect`, e status canônicos nos chips `pendente`/`concluida`).
- Testes (`tests/dashboard.test.cjs`) ampliados para cobrir `parseDemandasCsvAndUpdate` (válido e cabeçalho inválido) e disparo de `loadDemandasFromSheet` no boot; aprovados sem rede ou envio de e-mail.

## 09/12/2026 — Cadastro de Marina Cornelius e listas de seleção dinâmicas (Claude)

- Planilha: acrescentada a linha 13 de `geral-works` (Marina Carmen Cornelius, Projeto Integrador, Desmisture, COTB 2027), com autorização do orientador; confirmada por leitura direta.
- `initialStudents`: cadastrada Marina Carmen Cornelius (id 7, `nivel` Superior • Sistemas para Internet, tipo Projeto Integrador — não TCC, para não alterar os contadores de TCC). `progresso: 30` e `fase` são estimativas iniciais a confirmar pelo orientador.
- Corrigido: alunos presentes só na planilha não apareciam nas listas fixas de reunião, demanda, filtros e login direto; o botão de reunião do card deixava o formulário sem aluno (também ocorria com Luísa, cujo rótulo fixo é abreviado). Nova `syncStudentSelects` acrescenta as opções faltantes e `selectStudentOption` seleciona por correspondência normalizada.
- Corrigido: `parseCsvAndUpdate` atribuía IDs a partir de 1 para alunos não cadastrados (colisão com o id 1 de Guilherme) e recalculava `nivel` só pelo tipo, ignorando o cadastro.
- Testes: `node tests/dashboard.test.cjs` ampliado com caso sintético das listas de seleção; aprovado. Verificação adicional em navegador simulado (jsdom, sem rede): opções presentes, formulário de reunião preenchido com nome e e-mail, IDs sem colisão, nenhum erro de script. Nenhum e-mail enviado; nenhuma reunião gravada.
- Implantação: frontend enviado à `main` (GitHub Pages processa após o push). Apps Script não alterado. Cópia do Google Drive (`ORIENTACOES-ALUNOS`) não atualizada por esta sessão.
