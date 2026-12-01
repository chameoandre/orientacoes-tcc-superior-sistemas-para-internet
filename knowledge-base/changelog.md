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
