const fs = require('fs');
const vm = require('vm');
const assert = require('assert').strict;
const path = require('path');
process.chdir(path.join(__dirname, '..'));
const html = fs.readFileSync('dashboard-orientacoes-tcc.html', 'utf8');
assert.equal(html, fs.readFileSync('index.html', 'utf8'));
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
const backend = fs.readFileSync('google-apps-script.gs', 'utf8');
new vm.Script(backend);
function section(start, end) { return html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start))); }
const storage = {
  'ifsc-tcc-demandas': JSON.stringify([{id:'shared', status:'Pendente'}, {id:'legacy',status:'Pendente'}]),
  'ifsc-tcc-demandas-v1': JSON.stringify([{id:'shared',status:'Concluída'}])
};
const ctx = {console, localStorage:{getItem:key=>storage[key] || null}};
vm.createContext(ctx);
vm.runInContext(section('    function readStoredArray(', '    // Initial Seed Data'), ctx);
vm.runInContext("const initialDemandas = [{id:'seed',status:'Concluída'}];",ctx);
vm.runInContext(section('    // Mescla a chave legada primeiro;', '    let currentFilter ='),ctx);
assert.equal(vm.runInContext("demandasData.find(d=>d.id==='shared').status",ctx),'concluida');
assert.equal(vm.runInContext('demandasData.length',ctx),3);
assert.equal(ctx.sameStudentName('Áluno Silva', ' aluno  silva '),true);
assert.equal(ctx.sameStudentName('Aluno Silva', 'Aluno Souza'),false);
storage.bad='broken';
const originalConsole = ctx.console; ctx.console = {warn:()=>{}};
assert.equal(ctx.readStoredArray('bad').length,0); assert.equal(storage.bad,'broken');
assert.deepEqual(ctx.readStoredObject('bad', {ok:true}), {ok:true}); assert.equal(storage.bad,'broken');
assert.ok(ctx.generateDemandId().startsWith('DEM-'));
assert.equal(ctx.matchesStudentName('Aluno Ávila (TCC)', 'Aluno Avila'), true);
assert.equal(ctx.matchesStudentName('Aluno Silva', 'Aluno Souza'), false);
ctx.console = originalConsole;
ctx.getBancaObsStorage=()=>({}); ctx.initialBancaPareceres={};
ctx.meetingsData=[{alunoNome:'Aluno Silva', tipo:'Banca de Defesa',data:'23/11/2026',pauta:'Defesa (Aprovado)',deliberacoes:'Texto sintético'}];
ctx.formatDateBR=v=>v;
vm.runInContext(section('    function getStudentBancaObs(', '    function openBancaObsModal'),ctx);
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'}).dataDefesa,'2026-11-23');
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'}).resultado,'Aprovado');
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'})._origem,'sheets');
ctx.meetingsData=[{alunoNome:'Aluno Silva', tipo:'Banca de Defesa',data:'23/11/2026',pauta:'Defesa sem resultado entre parenteses',deliberacoes:'Texto sintético'}];
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'}).resultado,'');
ctx.meetingsData=[{alunoNome:'Aluno Silva', tipo:'Banca de Defesa',data:'23/11/2026',pauta:'Defesa (Aprovado)',deliberacoes:'Texto remoto'}];
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Souza'}).textoDefesa,'');
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Souza'}).dataDefesa,'');
ctx.getBancaObsStorage=()=>({'Aluno Silva':{textoDefesa:'Rascunho não sincronizado'}});
const localDivergent = ctx.getStudentBancaObs({nome:'Aluno Silva'});
assert.equal(localDivergent.textoDefesa,'Rascunho não sincronizado');
assert.equal(localDivergent._origem,'local');
assert.equal(localDivergent._hasRemoteDivergence,true);
// CSV remoto atualiza texto sem descartar checklist local e sem duplicar por acento.
ctx.meetingsData=[{alunoNome:'Aluno Ávila',tipo:'Banca de Defesa',data:'23/11/2026',items:[{id:'item-local',status:'resolvido'}]}];
ctx.renderMeetings=()=>{}; ctx.renderProjects=()=>{}; ctx.renderDemandas=()=>{}; ctx.updateKpiCounts=()=>{}; ctx.studentsData=[];
vm.runInContext(section('    function parseCSVToRows(', '    // Live Sync with Google Sheets'),ctx);
ctx.parseMeetingsCsvAndUpdate('Data,Hora,Aluno,Tipo,Pauta,Deliberações,Próximos Passos,Pendências,Resolvidos\n23/11/2026,19:00,Aluno Avila,Banca de Defesa,Defesa,Texto remoto,,Ajustar texto,Apresentado');
assert.equal(ctx.meetingsData.length,1);
assert.equal(ctx.meetingsData[0].deliberacoes,'Texto remoto');
assert.equal(ctx.meetingsData[0].pendencias,'Ajustar texto');
assert.equal(ctx.meetingsData[0].items[0].status,'resolvido');
// CSV remoto de demandas-registro: valida cabeçalho, mescla por ID e preserva demandas locais ausentes.
vm.runInContext("demandasData = [{id:'DEM-local', data:'2026-11-30', escopo:'Aluno Teste', titulo:'Local', status:'pendente'}, {id:'DEM-rem-1', data:'2026-12-01', escopo:'Aluno Teste', titulo:'Antigo', status:'pendente'}];", ctx);
ctx.parseDemandasCsvAndUpdate('Próximos compromissos,Data,Dias\nEntrega,29/05,-186');
assert.equal(vm.runInContext('demandasData.length', ctx), 2);
ctx.parseDemandasCsvAndUpdate('ID,Data,Escopo / Aluno,Categoria,Título,Prazo,Critérios de Aceite,Orientações,Link Meet,Status,Criado Por,Data Registro\nDEM-rem-1,2026-12-01,Aluno Teste,TCC,Título Remoto,2026-12-05,Crit,Desc,,Concluída,Orientador,\nDEM-rem-2,2026-12-02,Todos os Orientandos,Geral,Broadcast,2026-12-06,,,https://meet.test,Pendente,Orientador,');
const mergedDem = vm.runInContext('demandasData', ctx);
assert.equal(mergedDem.length, 3);
assert.equal(mergedDem[0].id, 'DEM-rem-2');
assert.equal(mergedDem[0].escopo, '*');
assert.equal(mergedDem.find(d=>d.id==='DEM-rem-1').status, 'concluida');
assert.equal(mergedDem.find(d=>d.id==='DEM-local').titulo, 'Local');
// Boot completo do script: DOMContentLoaded + unlockDashboard (orientador e estudante) sem ReferenceError.
function testFullBoot(mode) {
  let domCb = null;
  let fetchUrls = [];
  const makeEl = () => ({
    innerHTML: '', textContent: '', value: '', style: {},
    classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
    addEventListener(){}, setAttribute(){}, querySelectorAll(){ return []; }, querySelector(){ return null; },
    options: []
  });
  const bootStorage = {};
  const bootCtx = {
    console, setTimeout: () => 0, clearTimeout: () => {}, URL, URLSearchParams,
    localStorage: {
      getItem: k => (k in bootStorage ? bootStorage[k] : null),
      setItem: (k, v) => { bootStorage[k] = String(v); },
      removeItem: k => { delete bootStorage[k]; }
    },
    location: { search: '', href: 'https://example.test/' },
    history: { replaceState(){} },
    fetch: async url => { fetchUrls.push(String(url)); return { ok: true, status: 200, text: async () => '' }; },
    document: {
      getElementById: makeEl, querySelector: makeEl, querySelectorAll: () => [],
      addEventListener: (ev, cb) => { if (ev === 'DOMContentLoaded') domCb = cb; },
      body: { classList: { add(){}, remove(){} } },
      documentElement: { setAttribute(){} },
      createElement: makeEl
    }
  };
  bootCtx.window = bootCtx;
  vm.createContext(bootCtx);
  const mainScript = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)][0][1];
  vm.runInContext(mainScript, bootCtx);
  assert.equal(typeof bootCtx.renderPapers, 'function');
  assert.equal(typeof bootCtx.filterPapers, 'function');
  assert.equal(typeof bootCtx.filterPapersByStudent, 'function');
  assert.equal(typeof domCb, 'function');
  const adminEmail = vm.runInContext('ADMIN_EMAILS[0]', bootCtx);
  const studentEmail = vm.runInContext('initialStudents[0].email', bootCtx);
  if (mode === 'admin-saved') {
    bootStorage['ifsc_orientador_session'] = JSON.stringify({ email: adminEmail, name: 'Orientador Teste', role: 'admin', expiresAt: Date.now() + 86400000 });
  } else if (mode === 'student-saved') {
    bootStorage['ifsc_orientador_session'] = JSON.stringify({ email: studentEmail, name: 'Estudante Teste', role: 'student', expiresAt: Date.now() + 86400000 });
  }
  domCb();
  if (mode === 'fresh-login') {
    bootCtx.unlockDashboard({ email: adminEmail, name: 'Orientador Teste', role: 'admin', expiresAt: Date.now() + 86400000 });
  }
  assert.ok(fetchUrls.some(u => u.includes('sheet=reunioes-registro')), 'loadMeetingsFromSheet deve disparar no boot');
  assert.ok(fetchUrls.some(u => u.includes('sheet=demandas-registro')), 'loadDemandasFromSheet deve disparar no boot');
}
testFullBoot('admin-saved');
testFullBoot('student-saved');
testFullBoot('fresh-login');
// Backend simulado: nenhuma chamada externa e nenhum e-mail.
let rows=[['Data','Hora','Aluno','Tipo','Pauta','Deliberações','Próximos Passos'], ['23/11/2026','19:00','Aluno Ávila','Banca de Defesa','Anterior','Original','','Pendência','Resolvido','']];
let cols=7; let mailCount=0;
const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getMaxColumns:()=>cols,insertColumnsAfter:(_,count)=>{cols+=count;},appendRow:r=>rows.push(r),getRange:(row,col,height,width)=>({getValues:()=>[Array.from({length:width},(_,i)=>rows[row-1][col-1+i]||'')],setValues:values=>{values.forEach((r,offset)=>r.forEach((v,i)=>{rows[row-1+offset][col-1+i]=v;}));},setValue:value=>{rows[row-1][col-1]=value;}})};
const bctx={console,LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{}})},SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:()=>sheet,getSpreadsheetTimeZone:()=> 'America/Sao_Paulo'})},ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({text,setMimeType(){return this;}})},MailApp:{sendEmail:()=>{mailCount++;}},Utilities:{formatDate:()=> '23/11/2026'}};
vm.createContext(bctx); vm.runInContext(backend,bctx);
function post(data){return JSON.parse(bctx.doPost({postData:{contents:JSON.stringify(data)}}).text);}
assert.equal(post({acao:'desconhecida'}).status,'error'); assert.equal(rows.length,2);
assert.equal(post({acao:'registrar_reuniao',data:'23/11/2026',tipo:'Banca de Defesa'}).status,'error');
assert.equal(post({acao:'gravar_reuniao',alunoNome:'Aluno Avila',data:'23/11/2026',tipo:'Banca de Defesa',deliberacoes:'Atualizado'}).status,'success');
assert.equal(rows.length,2); assert.equal(rows[1][5],'Atualizado'); assert.equal(rows[1][1],'19:00'); assert.equal(rows[1][7],'Pendência'); assert.equal(cols,10);
assert.equal(post({action:'gravar_reuniao',aluno:'Aluno Souza',data:'23/11/2026',tipo:'Banca de Defesa',deliberacoes:'Novo'}).status,'success'); assert.equal(rows.length,3);
rows=[['ID'],['DEM-test']];
assert.equal(post({acao:'concluir_demanda',demandaId:'DEM-inexistente'}).status,'error');
assert.equal(post({acao:'concluir_demanda',demandaId:'DEM-test'}).status,'success'); assert.equal(rows[1][9],'Concluída');
assert.equal(post({acao:'reabrir_demanda',demandaId:'DEM-test'}).status,'success'); assert.equal(rows[1][9],'Pendente');
assert.equal(mailCount,0);
// Listas de seleção: orientando novo (dados sintéticos) entra nas listas sem duplicar opções fixas
{
  const mkSelect = values => ({ options: values.map(v => ({ value: v, textContent: v })), value: '',
    appendChild(o) { this.options.push(o); } });
  const selects = { meetingAlunoSelect: mkSelect(['', 'Aluno Avila']), directStudentSelect: mkSelect(['avila@example.test']) };
  const sctx = { console, matchesStudentName: ctx.matchesStudentName,
    document: { getElementById: id => selects[id] || null, createElement: () => ({ value: '', textContent: '' }) },
    studentsData: [
      { nome: 'Aluno Ávila Completo', email: 'avila@example.test', tipo: 'TCC', statusOrientacao: 'Ativo' },
      { nome: 'Aluna Nova Sintetica', email: 'nova@example.test', tipo: 'Projeto Integrador', statusOrientacao: 'Ativo' },
      { nome: 'Grupo A, B', email: 'a@example.test; b@example.test', tipo: 'Projeto Integrador' }
    ] };
  vm.createContext(sctx);
  vm.runInContext(section('    const STUDENT_SELECT_CONFIGS', '    function normalizeDemandStatus('), sctx);
  vm.runInContext('syncStudentSelects(); syncStudentSelects();', sctx);
  const meetingValues = selects.meetingAlunoSelect.options.map(o => o.value);
  assert.deepEqual(meetingValues, ['', 'Aluno Avila', 'Aluna Nova Sintetica', 'Grupo A, B']);
  assert.deepEqual(selects.directStudentSelect.options.map(o => o.value), ['avila@example.test', 'nova@example.test']);
  vm.runInContext("selectStudentOption('meetingAlunoSelect', 'Aluno Ávila Completo')", sctx);
  assert.equal(selects.meetingAlunoSelect.value, 'Aluno Avila');
  vm.runInContext("selectStudentOption('meetingAlunoSelect', 'Aluna Nova Sintetica')", sctx);
  assert.equal(selects.meetingAlunoSelect.value, 'Aluna Nova Sintetica');
}
console.log('OK: sintaxe, HTMLs iguais, boot completo (orientador/estudante), migração/status de demandas, homônimos/acentos, cache preservado, data ISO, validação e upsert de defesa, concluir/reabrir demanda, listas de seleção sincronizadas e nenhum e-mail.');
