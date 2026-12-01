> Documentação atual: [knowledge-base/README.md](knowledge-base/README.md). O texto abaixo registra a análise inicial e pode descrever comportamentos anteriores às correções.

# Painel de orientações de TCC e Projetos Integradores

## Objetivo e arquivos

Controlar orientandos de TCC e PI, reuniões, pendências, demandas, bancas e produções científicas. Implementação originalmente elaborada com Antigravity; este documento serve de contexto para manutenção por pessoas e outras IAs.

- `dashboard-orientacoes-tcc.html`: aplicação estática com CSS, dados e JavaScript no mesmo arquivo.
- `index.html`: cópia idêntica para entrada do site. Manter as duas versões sincronizadas.
- `google-apps-script.gs`: referência local do backend Apps Script; editar este arquivo não atualiza a implantação remota.
- `devolutivas/`: páginas de revisão dos trabalhos.

## Dados e precedência atual

A planilha compartilhada é https://docs.google.com/spreadsheets/d/193Uemkt_-eAkzlQxUuAznmwLxzzO4FW6mjw1e_DURhA/edit . Abas verificadas em 01/12/2026: `geral-works` (gid 0), `Bancas` (645107752), `reunioes-registro` (69149962) e `Atalhos importantes` (oculta).

1. `initialStudents`, `initialMeetings`, `initialDemandas` e `papersData` fornecem conteúdo embutido no HTML. Verificar o nome exato dos arrays antes de editar.
2. `localStorage` guarda sessão, alterações cadastrais, reuniões, pareceres, demandas, botões e tema por navegador e origem. Não é armazenamento compartilhado.
3. A leitura CSV do Sheets atualiza cadastro e reuniões. O Apps Script recebe POSTs para gravação. A sincronização não é uniforme entre módulos.

Cadastro começa pelos dados embutidos e aplica `ifsc-tcc-students-overrides`. Reuniões combinam dados embutidos e locais por ID; ao ler Sheets, a combinação usa data, aluno e tipo, dando preferência às linhas remotas correspondentes.

`getStudentBancaObs` prioriza o parecer local (`ifsc-tcc-banca-pareceres`, por nome ou ID). Sem parecer local, busca reunião do tipo exato `Banca de Defesa`; depois usa `initialBancaPareceres`, que contém Marília, ou campos vazios. A identificação atual de reuniões usa o primeiro nome; isso pode confundir homônimos. Um parecer local pode ocultar uma atualização da planilha.

Produções científicas são mantidas em `papersData`, separadas dos cadastros; não presumir que alterações nas produções sejam gravadas no Sheets. TCC e PI compartilham o painel e são diferenciados pelos campos de tipo/nível.

## Contrato de reuniões

Colunas lidas em `reunioes-registro`: A Data, B Hora, C Aluno, D Tipo, E Pauta, F Deliberações, G Próximos Passos. O parser descarta linhas sem data ou aluno.

O backend local espera `alunoNome`, não `aluno`. A seleção de ações usa `acao`. Para pareceres, o frontend envia `acao: gravar_reuniao`, `alunoNome`, `data`, `tipo: Banca de Defesa`, `pauta`, `deliberacoes`, `proximosPassos`, `pendencias` e `enviarEmail: false`. No backend local, reuniões são tratadas pelo fluxo final de `doPost`, sem upsert: salvar novamente pode acrescentar outra linha.

POST com `mode: no-cors` retorna resposta opaca; completar o fetch não confirma sucesso no servidor. Conferir por leitura da planilha. Não anunciar confirmação remota com base só no fetch. Não enviar mensagens ou e-mails sem solicitação explícita.

## Correção de 01/12/2026

O parecer de Michel David de Souza, defesa de 23/11/2026, estava em A18:G18 de `reunioes-registro`, com apontamentos de Ryan e Fabiana e resultado Aprovado com ajustes. C18 estava vazia. Foi preenchida com o nome completo, preservando o texto e a formatação. Não foi criado um novo parecer nem inventado prazo final. A leitura posterior confirmou a correção.

O frontend enviava `aluno`, compatível com a ausência de nome observada na planilha. Corrigido para `alunoNome` nos dois HTMLs; adicionados await e aviso de que a confirmação depende da planilha. Corrigida também a conversão da data da reunião para o formato ISO aceito pelo formulário de parecer.

Marília possui parecer de defesa embutido no HTML; não havia reunião de defesa dela nas linhas preenchidas retornadas pela leitura A1:G100 da planilha. Assim, aparecer em outro navegador não prova que o parecer esteja no Sheets.

## Pontos para próxima evolução

- Definir uma fonte oficial por entidade, IDs estáveis e versão/data de atualização; evitar associação por primeiro nome.
- Implementar confirmação remota, reenvio de falhas e atualização idempotente de pareceres. Hoje o backend acrescenta reuniões e não preserva separadamente todos os campos do parecer (membros e pré-banca, por exemplo).
- Uniformizar carregamento de demandas: leitura inicial usa `ifsc-tcc-demandas`, mas gravações usam `ifsc-tcc-demandas-v1`.
- Conferir atualização para estudantes: `unlockDashboard` carrega reuniões remotas inicialmente apenas para administrador.
- Revisar autenticação no servidor. Login, papéis e filtros no JavaScript não protegem dados embutidos nem substituem autorização do backend. O código local sugere implantação pública do Apps Script; permissões efetivas e código implantado não foram auditados.
- Atualizar status, fases e prazos embutidos quando houver comprovação; o cadastro inicial de Michel ainda descreve etapas anteriores à defesa.

## Rotina de manutenção

Antes de alterar dados, verificar HTML, localStorage (quando acessível) e planilha. Preservar o texto original dos pareceres. Fazer cópia dos dois HTMLs antes de mudanças maiores, manter arquivos idênticos e validar a sintaxe de todos os scripts. Testar leitura do parecer sem armazenamento local e leitura do formulário de data. Publicar HTML exige atualizar o site; editar arquivos locais não publica automaticamente. Alterar o Apps Script exige implantação separada. Não houve publicação do site nem implantação do backend nesta correção.
