# Pendências conhecidas

1. Autorizar operações no servidor e revisar exposição de informações acadêmicas (planilha pública, Apps Script "Qualquer pessoa" e acesso direto de contingência na tela de login). Filtros locais não são controle de acesso.
2. Criar confirmação de gravação e fila de reenvio; definir conflitos por versão. Atualmente no-cors impede ler resposta.
3. Persistir parecer completo (membros, pré-banca e prazo estruturado) em entidade própria; decidir migração antes de alterar schema.
4. Sincronizar exclusão remota de demandas e upsert por ID em `salvar_demanda` (leitura de `demandas-registro`, concluir e reabrir já estão implementados).
5. IDs persistentes para alunos e reuniões (associação normalizada já adotada no frontend e backend, mas sem UUID persistente no Sheets).
6. Persistir checklists de forma estruturada no servidor; hoje apenas textos podem ser gravados e os itens continuam locais.
7. Avaliar persistência compartilhada para produções científicas (`papersData`) e colunas adicionais de cadastro (`statusOrientacao`, `fase`, `progresso`).
8. Revisar dados acadêmicos antigos com o orientador (incluindo linhas 15 e 17 vazias em `reunioes-registro` e registro remoto do parecer de Marília), sem inferir conclusão por data vencida ou defesa registrada.
9. Formalizar verificação automatizada do GitHub Pages e navegador após push; alinhar ou descontinuar cópia paralela em `trabalho-de-conclusao-de-curso-tcc/index.html`.
10. Migrar pareceres locais antigos com exportação e comparação assistida; aviso visual de divergência já existe, sem apagar cache automaticamente.
11. Separar "estudante" de "vínculo de orientação": cards de estudantes com flags (orientando de TCC, PI, coautoria em publicação etc.) e controle de produções por estudante, em vez de cadastrar todo estudante como orientando. Pedido do orientador em 09/12/2026 (caso Marina Cornelius / Desmisture). Exige ADR antes de alterar o schema de `geral-works`.
12. Gerar todas as listas de seleção a partir de `studentsData` e remover as opções fixas do HTML (hoje `syncStudentSelects` apenas acrescenta as que faltam).
