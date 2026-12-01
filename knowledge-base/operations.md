# Operação e verificação

## Localizar e registrar um parecer

1. Conferir nome completo, data, tipo e texto na planilha. Não confundir pré-banca com defesa.
2. Se a linha já contém o parecer, corrigir somente a identificação faltante; não duplicar o texto.
3. Recarregar reuniões ou usar Sincronizar no painel. Se houver parecer local antigo, exportar/copiar seu conteúdo antes de qualquer remoção; ele prevalece sobre o remoto.
4. Confirmar por nova leitura da linha na planilha. Se não houver confirmação, informar salvamento local/envio solicitado.

Não remover localStorage globalmente: ele pode conter observações ainda não compartilhadas.

## Manutenção do código

Editar dashboard-orientacoes-tcc.html e copiar para index.html. Rodar `node tests/dashboard.test.cjs`. Testes usam dados sintéticos e backend simulado; não enviam mensagens e não escrevem na planilha real. Conferir também navegador com perfil de orientador e estudante quando disponível. Testes locais não substituem teste do serviço implantado.

## Publicação

Site e Apps Script têm ciclos independentes. Publicar os HTMLs pelo fluxo habitual do site. Para backend: salvar código no projeto vinculado à planilha e atualizar a implantação para nova versão. Antes de testar escrita real, revisar acesso/autorização e usar registro de teste acordado. Não executar envio de e-mail como teste implícito. Confirmar a implantação e ler o resultado remoto antes de anunciar conclusão em produção.

As correções do frontend e a base de conhecimento foram enviadas à branch main nos commits 7439eea, c25fe53 e 6da631e, em 01/12/2026, pelo Git local autenticado via osxkeychain; a publicação efetiva no GitHub Pages foi verificada por hash SHA-256. A pasta de trabalho oficial no Google Drive é `ORIENTACOES-ALUNOS` (uma cópia antiga em `CURSOS/.../trabalho-de-conclusao-de-curso-tcc/index.html` não deve ser usada como fonte de edição). Em 01/12/2026, a Versão 9 do `google-apps-script.gs` foi implantada no Web App ativo (`...FdUTdlc/exec`) e o `GOOGLE_SCRIPT_WEBAPP_URL` do painel foi atualizado para esse endpoint; recomenda-se arquivar implantações antigas duplicadas no editor do Apps Script. O registro de Michel e a nova aba `demandas-registro` (com as 8 demandas de Marília) foram confirmados por leitura na planilha.

## Documentação

Contrato mudou: atualizar data-contracts.md. Fluxo mudou: architecture.md. Novo motivo/tradeoff arquitetural: novo ADR numerado. Ao encerrar: registrar histórico, testes e o que está efetivamente implantado. README-dashboard.md é referência histórica da análise inicial, não a especificação atual.
