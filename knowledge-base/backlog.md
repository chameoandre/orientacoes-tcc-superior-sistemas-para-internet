# Pendências conhecidas

1. Autorizar operações no servidor e revisar exposição de informações acadêmicas. Filtros locais não são controle de acesso.
2. Criar confirmação de gravação e fila de reenvio; definir conflitos por versão. Atualmente no-cors impede ler resposta.
3. Persistir parecer completo (membros, pré-banca e prazo estruturado) em entidade própria; decidir migração antes de alterar schema.
4. Ler demandas do Sheets e sincronizar reabertura/exclusão. Hoje esses estados não são compartilhados integralmente.
5. IDs persistentes para alunos e reuniões e associação uniforme em todos os módulos; eliminar comparações por primeiro nome restantes.
6. Persistir checklists de forma estruturada no servidor; hoje apenas textos podem ser gravados e os itens continuam locais.
7. Unificar armazenamento tolerante em outros módulos; JSON local inválido ainda pode afetar cadastros, reuniões e preferências.
8. Revisar dados acadêmicos antigos com o orientador, sem inferir conclusão por data vencida ou defesa registrada.
9. Formalizar verificação do GitHub Pages após push. Repositório oficial identificado e correções enviadas via Git local autenticado em cópia temporária; a pasta do Drive permanece sem .git.
10. Migrar pareceres locais antigos com exportação e comparação assistida; não apagar cache automaticamente.
