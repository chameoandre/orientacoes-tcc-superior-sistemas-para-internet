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
ctx.console = originalConsole;
ctx.getBancaObsStorage=()=>({}); ctx.initialBancaPareceres={};
ctx.meetingsData=[{alunoNome:'Aluno Silva', tipo:'Banca de Defesa',data:'23/11/2026',pauta:'Defesa (Aprovado)',deliberacoes:'Texto sintético'}];
ctx.formatDateBR=v=>v;
vm.runInContext(section('    function getStudentBancaObs(', '    function openBancaObsModal'),ctx);
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'}).dataDefesa,'2026-11-23');
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Souza'}).textoDefesa,'');
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Souza'}).dataDefesa,'');
ctx.getBancaObsStorage=()=>({'Aluno Silva':{textoDefesa:'Rascunho não sincronizado'}});
assert.equal(ctx.getStudentBancaObs({nome:'Aluno Silva'}).textoDefesa,'Rascunho não sincronizado');
// CSV remoto atualiza texto sem descartar checklist local.
ctx.meetingsData=[{alunoNome:'Aluno Silva',tipo:'Banca de Defesa',data:'23/11/2026',items:[{id:'item-local',status:'resolvido'}]}];
ctx.renderMeetings=()=>{}; ctx.renderProjects=()=>{}; ctx.studentsData=[];
vm.runInContext(section('    function parseCSVToRows(', '    // Live Sync with Google Sheets'),ctx);
ctx.parseMeetingsCsvAndUpdate('Data,Hora,Aluno,Tipo,Pauta,Deliberações,Próximos Passos,Pendências,Resolvidos\n23/11/2026,19:00,Aluno Silva,Banca de Defesa,Defesa,Texto remoto,,Ajustar texto,Apresentado');
assert.equal(ctx.meetingsData.length,1);
assert.equal(ctx.meetingsData[0].deliberacoes,'Texto remoto');
assert.equal(ctx.meetingsData[0].pendencias,'Ajustar texto');
assert.equal(ctx.meetingsData[0].items[0].status,'resolvido');
// Backend simulado: nenhuma chamada externa e nenhum e-mail.
let rows=[['Data','Hora','Aluno','Tipo','Pauta','Deliberações','Próximos Passos'], ['23/11/2026','19:00','Aluno Silva','Banca de Defesa','Anterior','Original','','Pendência','Resolvido','']];
let cols=7; let mailCount=0;
const sheet={getDataRange:()=>({getValues:()=>rows.map(r=>r.slice())}),getMaxColumns:()=>cols,insertColumnsAfter:(_,count)=>{cols+=count;},appendRow:r=>rows.push(r),getRange:(row,col,height,width)=>({getValues:()=>[Array.from({length:width},(_,i)=>rows[row-1][col-1+i]||'')],setValues:values=>{values.forEach((r,offset)=>r.forEach((v,i)=>{rows[row-1+offset][col-1+i]=v;}));},setValue:value=>{rows[row-1][col-1]=value;}})};
const bctx={console,LockService:{getScriptLock:()=>({waitLock:()=>{},releaseLock:()=>{}})},SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:()=>sheet,getSpreadsheetTimeZone:()=> 'America/Sao_Paulo'})},ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({text,setMimeType(){return this;}})},MailApp:{sendEmail:()=>{mailCount++;}},Utilities:{formatDate:()=> '23/11/2026'}};
vm.createContext(bctx); vm.runInContext(backend,bctx);
function post(data){return JSON.parse(bctx.doPost({postData:{contents:JSON.stringify(data)}}).text);}
assert.equal(post({acao:'desconhecida'}).status,'error'); assert.equal(rows.length,2);
assert.equal(post({acao:'registrar_reuniao',data:'23/11/2026',tipo:'Banca de Defesa'}).status,'error');
assert.equal(post({acao:'gravar_reuniao',alunoNome:'Aluno Silva',data:'23/11/2026',tipo:'Banca de Defesa',deliberacoes:'Atualizado'}).status,'success');
assert.equal(rows.length,2); assert.equal(rows[1][5],'Atualizado'); assert.equal(rows[1][1],'19:00'); assert.equal(rows[1][7],'Pendência'); assert.equal(cols,10);
assert.equal(post({action:'gravar_reuniao',aluno:'Aluno Souza',data:'23/11/2026',tipo:'Banca de Defesa',deliberacoes:'Novo'}).status,'success'); assert.equal(rows.length,3);
rows=[['ID'],['DEM-test']];
assert.equal(post({acao:'concluir_demanda',demandaId:'DEM-test'}).status,'success'); assert.equal(rows[1][9],'Concluída');
assert.equal(mailCount,0);
console.log('OK: sintaxe, HTMLs iguais, migração/status de demandas, homônimos, cache preservado, data ISO, validação e upsert de defesa, demandaId e nenhum e-mail.');
