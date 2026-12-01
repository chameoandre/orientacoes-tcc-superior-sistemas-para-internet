# Instruções para manutenção do dashboard

Escopo: esta pasta de orientações e seus descendentes, respeitando instruções mais específicas.

Antes de alterar o painel, ler `knowledge-base/README.md`, `architecture.md` e `data-contracts.md`. Para salvar/publicar, ler `operations.md`. Registrar mudanças de comportamento em `changelog.md` e decisões novas em `decisions/`.

- Não tratar localStorage como armazenamento compartilhado nem fetch no-cors como confirmação remota.
- Não inventar pareceres, resultados, prazos ou estados acadêmicos. Preservar o texto original e indicar a fonte.
- Não enviar e-mails ou notificações durante testes. Não incluir dados pessoais reais em novos exemplos de teste.
- Manter `index.html` e `dashboard-orientacoes-tcc.html` idênticos. Alterar o segundo e copiar para o primeiro.
- Rodar `node tests/dashboard.test.cjs` após mudanças de lógica.
- Alteração no arquivo Apps Script não é implantação. Distinguir arquivos locais, planilha compartilhada e site publicado no relato final.
- Documentação não deve copiar tokens, sessões nem credenciais. Referenciar contratos e caminhos de código.
- Não prometer privacidade baseada em filtros no navegador; autorização precisa existir no servidor.
- Ao encerrar, atualizar o changelog com alterações, testes, limitações e implantação pendente. Não substituir histórico de outras IAs.
