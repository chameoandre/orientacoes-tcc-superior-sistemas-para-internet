# Base de conhecimento do dashboard

Ponto de entrada para pessoas, Codex, Antigravity e outras IAs. Markdown UTF-8 no mesmo projeto do código permite revisão e sincronização pelo armazenamento existente. Não é uma memória automática entre serviços: cada IA precisa abrir estes arquivos.

## Organização

Adotamos organização inspirada em Diátaxis (explicação, referência e guias operacionais) e ADRs (Architecture Decision Records). `AGENTS.md` orienta agentes que reconhecem esse arquivo; nos demais, instruir explicitamente a leitura deste índice.

| Documento | Uso |
| --- | --- |
| [Arquitetura](architecture.md) | Explicação do funcionamento e fontes |
| [Contratos](data-contracts.md) | Referência de campos, chaves e precedência |
| [Operação](operations.md) | Como verificar, salvar, testar e publicar |
| [Pendências](backlog.md) | Limites conhecidos e próximos trabalhos |
| [Decisão inicial](decisions/0001-documentacao-e-persistencia.md) | Motivos das convenções |
| [Histórico](changelog.md) | Mudanças, evidências e situação de implantação |

## Colaboração

Antes de implementar: ler os contratos, verificar estado real e identificar a fonte de cada dado. Depois: testar, atualizar documentação afetada e registrar o resultado no histórico. Mudanças de arquitetura exigem um ADR com contexto, decisão, consequências e estado. Não criar resumos concorrentes da arquitetura em arquivos separados por IA.

O repositório oficial é https://github.com/chameoandre/orientacoes-tcc-superior-sistemas-para-internet . A pasta de trabalho no Google Drive não possui .git; para publicar com Git, usar uma cópia temporária do repositório e revisar o diff antes do commit. Google Drive sincroniza arquivos, porém não evita edições simultâneas conflitantes.
