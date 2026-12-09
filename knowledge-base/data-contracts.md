# Contratos de dados

## Fontes e precedência implementada

| Entidade | Inicial | Local | Compartilhado |
| --- | --- | --- | --- |
| Orientando | initialStudents | ifsc-tcc-students-overrides | geral-works, CSV gid 0; parser específico |
| Reunião | initialMeetings | ifsc-tcc-meetings | reunioes-registro |
| Parecer | initialBancaPareceres | ifsc-tcc-banca-pareceres | reunião Banca de Defesa |
| Demanda | initialDemandas | ifsc-tcc-demandas-v1 | demandas-registro (leitura CSV + POST salvar/concluir/reabrir) |
| Produção | papersData | sem persistência geral | sem sincronização implementada |
| Revisão (Banca) | initialReviews | sem persistência local | Web App separado (`REVISOES_WEBAPP_URL`, "Somente eu") |

Demandas: mesclar chave legada ifsc-tcc-demandas e chave atual por ID; atual prevalece. Depois sobrepor aos dados iniciais e normalizar status para pendente/concluida. Ao carregar o CSV remoto (`demandas-registro`), o parser valida o cabeçalho (`ID`, `Título`/`Status`/`Escopo`), aplica a última linha remota por ID sobre o estado em memória e preserva demandas locais/seed ausentes da planilha (sem apagar localStorage). A leitura usa helpers tolerantes (`readStoredArray` / `readStoredObject`) e não remove chave legada nem regrava conteúdo inválido. IDs novos usam `generateDemandId()` (`crypto.randomUUID` com fallback seguro fora de contexto seguro).

Reuniões: dados locais sobrepõem os iniciais por ID. CSV prevalece por data formatada + nome normalizado (`sameStudentName`) + tipo; checklists locais são preservados. IDs do parser são transitórios e não servem como identidade remota. Parecer: local por nome/ID prevalece (com aviso visual quando diverge da versão remota), depois reunião de defesa (extração de resultado apenas quando explícito no final da pauta entre parênteses, sem inventar data ou resultado), depois seed. A associação usa `sameStudentName` / `matchesStudentName` (normalização NFD sem acento/caixa/espaços).

## Cadastro de orientandos (frontend)

- Uma linha nova em `geral-works` gera card na leitura CSV. Para aparecer com nível, fase, progresso e tags corretos, o aluno também deve constar em `initialStudents`; o parser usa o `nivel` cadastrado e só cai no padrão por tipo (`TCC` → Superior, demais → Técnico Integrado) quando não há cadastro.
- Alunos sem cadastro recebem ID transitório maior que todos os IDs existentes (antes começava em 1 e colidia com IDs de `initialStudents`).
- As listas `directStudentSelect`, `meetingAlunoSelect`, `demandAlunoSelect`, `meetingFilterSelect`, `demandaFilterSelect` e `paperStudentFilter` mantêm as opções fixas do HTML e recebem, via `syncStudentSelects`, os orientandos carregados que faltam (no login direto, apenas quem tem um único e-mail). Valor das opções: nome completo (ou e-mail no login direto).
- O campo `tipo` alimenta os contadores de TCC (`tipo === 'TCC'`); não usar "TCC" para trabalhos que não são TCC.

## Cadastro e e-mail no Apps Script

- `atualizar_aluno`: localiza linha na primeira aba (`geral-works`) por nome normalizado completo (fallback por primeiro nome normalizado) e atualiza apenas colunas D (`linkDashboard`), G (`prazoEntrega`), H (`status`), I (`statusDetalhe`), R (`linkOverleaf`) e S (`linkGithub`). Campos `statusOrientacao`, `fase` e `progresso` ficam em `ifsc-tcc-students-overrides` (não possuem colunas gravadas pelo backend).
- `enviar_email`: envia ata de reunião via `MailApp.sendEmail` para `alunoEmail` ou fallback `buscarEmailOrientando`.

## Reuniões no Sheets

Planilha: 193Uemkt_-eAkzlQxUuAznmwLxzzO4FW6mjw1e_DURhA. Aba reunioes-registro, sheetId 69149962. A Data, B Hora, C Aluno, D Tipo, E Pauta, F Deliberações, G Próximos Passos, H Pendências Pactuadas, I Itens Resolvidos, J Data Registro. A aba verificada em 01/12/2026 possui apenas A:G; backend atualizado expande para dez colunas na primeira gravação. O parser aceita ausência de H:I.

POST: acao registrar_reuniao ou gravar_reuniao; alunoNome, data DD/MM/YYYY, tipo obrigatórios. Opcionais hora, pauta, deliberacoes, proximosPassos, pendencias, itensResolvidos, enviarEmail e alunoEmail. Backend aceita aliases legados action/aluno. Ação desconhecida ou reunião sem aluno/data/tipo retorna erro sem gravar.

Defesa: tipo exato Banca de Defesa. O backend atualizado procura de baixo para cima por data + nome completo normalizado (`nomesCorrespondem_`, ignorando acentos/caixa/espaços) + tipo e atualiza a última linha correspondente. Datas Date do Sheets são formatadas no fuso da planilha. Sem correspondência, acrescenta linha. Alterar data cria outro registro; duplicatas históricas não são apagadas. Não é idempotência geral de reuniões. Hora e campos H:I omitidos preservam valores anteriores. Campos membros e textoPreBanca continuam locais/seed, sem contrato remoto próprio.

## Demandas e confirmação

Criar: acao salvar_demanda, id, alunoNome/escopo, categoria, titulo, prazo, criterios, descricao, linkMeet, status. Concluir / Reabrir: acao `concluir_demanda` ou `reabrir_demanda`, `demandaId` (backend também aceita `id` legado e retorna erro se o ID não for encontrado na aba `demandas-registro`). Excluir ainda é operação apenas local. Criar demanda ainda acrescenta linha; não há upsert por ID.

Todas as gravações no-cors são tentativas. Estados conceituais: salvo localmente, envio solicitado, confirmado por leitura, falha de rede. Não apresentar envio solicitado como confirmação. Não há fila automática de reenvio nem resolução de conflitos por versão.
