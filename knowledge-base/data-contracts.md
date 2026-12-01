# Contratos de dados

## Fontes e precedência implementada

| Entidade | Inicial | Local | Compartilhado |
| --- | --- | --- | --- |
| Orientando | initialStudents | ifsc-tcc-students-overrides | geral-works, CSV gid 0; parser específico |
| Reunião | initialMeetings | ifsc-tcc-meetings | reunioes-registro |
| Parecer | initialBancaPareceres | ifsc-tcc-banca-pareceres | reunião Banca de Defesa |
| Demanda | initialDemandas | ifsc-tcc-demandas-v1 | POST demandas-registro; sem leitura remota implementada |
| Produção | papersData | sem persistência geral | sem sincronização implementada |

Demandas: mesclar chave legada ifsc-tcc-demandas e chave atual por ID; atual prevalece. Depois sobrepor aos dados iniciais e normalizar status para pendente/concluida. A leitura não remove a chave legada nem regrava conteúdo inválido. IDs novos usam crypto.randomUUID, exigindo navegador moderno em contexto seguro.

Reuniões: dados locais sobrepõem os iniciais por ID. CSV prevalece por data formatada + nome + tipo; checklists locais são preservados. IDs do parser são transitórios e não servem como identidade remota. Parecer: local por nome/ID prevalece, depois reunião de defesa, depois seed; a associação de pareceres usa nome completo sem diferenças de acento/caixa/espaços. Outros módulos ainda têm associação por primeiro nome.

## Reuniões no Sheets

Planilha: 193Uemkt_-eAkzlQxUuAznmwLxzzO4FW6mjw1e_DURhA. Aba reunioes-registro, sheetId 69149962. A Data, B Hora, C Aluno, D Tipo, E Pauta, F Deliberações, G Próximos Passos, H Pendências Pactuadas, I Itens Resolvidos, J Data Registro. A aba verificada em 01/12/2026 possui apenas A:G; backend atualizado expande para dez colunas na primeira gravação. O parser aceita ausência de H:I.

POST: acao registrar_reuniao ou gravar_reuniao; alunoNome, data DD/MM/YYYY, tipo obrigatórios. Opcionais hora, pauta, deliberacoes, proximosPassos, pendencias, itensResolvidos, enviarEmail e alunoEmail. Backend aceita aliases legados action/aluno. Ação desconhecida ou reunião sem aluno/data/tipo retorna erro sem gravar.

Defesa: tipo exato Banca de Defesa. O backend atualizado procura de baixo para cima por data + nome completo (caixa ignorada) + tipo e atualiza a última linha correspondente. Datas Date do Sheets são formatadas no fuso da planilha. Sem correspondência, acrescenta linha. Alterar data cria outro registro; duplicatas históricas não são apagadas. Não é idempotência geral de reuniões. Hora e campos H:I omitidos preservam valores anteriores. Campos membros e textoPreBanca continuam locais/seed, sem contrato remoto próprio.

## Demandas e confirmação

Criar: acao salvar_demanda, id, alunoNome/escopo, categoria, titulo, prazo, criterios, descricao, linkMeet, status. Concluir: acao concluir_demanda, demandaId (backend também aceita id legado). Reabrir/excluir ainda são operações apenas locais. Criar demanda ainda acrescenta linha; não há upsert por ID.

Todas as gravações no-cors são tentativas. Estados conceituais: salvo localmente, envio solicitado, confirmado por leitura, falha de rede. Não apresentar envio solicitado como confirmação. Não há fila automática de reenvio nem resolução de conflitos por versão.
