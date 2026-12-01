# ADR 0001 — Documentação compartilhada e persistência explícita

Data: 01/12/2026. Estado: adotado para documentação e correções locais; implantação pendente.

## Contexto

Painel estático desenvolvido com Antigravity reúne dados embutidos, locais e remotos. Diferentes IAs precisam compreender prioridades e não confundir conteúdo visível com gravação compartilhada. O caso Michel mostrou parecer remoto sem associação ao aluno.

## Decisão

Usar knowledge-base em Markdown, índice inspirado em Diátaxis, ADRs numerados e AGENTS.md como entrada operacional. Documentação permanece ao lado do código e é atualizada na mesma mudança. Manter arquitetura existente nesta rodada, corrigindo falhas comprovadas sem reescrever aplicação ou apagar caches. Distinguir arquivo local, tentativa de envio e confirmação por leitura.

## Consequências

Leitura e edição independem de fornecedor de IA. Atualização depende da disciplina dos colaboradores; AGENTS.md não é reconhecido automaticamente por todos. Não resolve sincronização nem autorização sozinho. Migração para backend autenticado e fonte oficial única requer decisão futura e plano de dados. Uma nova decisão deve marcar a anterior como substituída, preservando seu histórico.
