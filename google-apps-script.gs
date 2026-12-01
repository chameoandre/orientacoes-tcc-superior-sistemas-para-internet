/**
 * ============================================================================
 * GOOGLE APPS SCRIPT: BACKEND DE INTEGRAÇÃO DO DASHBOARD DE TCC (IFSC GAROPABA)
 * ============================================================================
 *
 * Este script deve ser colado em:
 * Extensões > Apps Script da planilha do Google Sheets:
 * https://docs.google.com/spreadsheets/d/193Uemkt_-eAkzlQxUuAznmwLxzzO4FW6mjw1e_DURhA/edit
 *
 * Após colar:
 * 1. Clique em "Salvar" (ícone de disquete).
 * 2. Clique em "Implantar" > "Gerenciar implantações".
 * 3. Clique no ícone de lápis (Editar) na implantação existente.
 * 4. Em "Versão", selecione "Nova versão".
 * 5. Garanta que "Quem pode acessar" esteja como "Qualquer pessoa" (Anyone).
 * 6. Clique em "Implantar".
 */

function normalizarTexto_(valor) {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function nomesCorrespondem_(a, b) {
  var na = normalizarTexto_(a);
  var nb = normalizarTexto_(b);
  return !!na && na === nb;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  // Aguarda até 10 segundos para evitar concorrência
  lock.waitLock(10000);

  try {
    var rawData = e.postData ? e.postData.contents : null;
    if (!rawData) {
      return ContentService.createTextOutput(JSON.stringify({
        status: 'error',
        message: 'Nenhum dado recebido no corpo da requisição.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(rawData);
    // Compatibilidade com clientes antigos; ações desconhecidas nunca viram reuniões.
    data.acao = data.acao || data.action;
    data.alunoNome = data.alunoNome || data.aluno;
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // ========================================================================
    // CASO 1: ATUALIZAR DADOS CADASTRAIS DO ORIENTANDO (Aba PRÉ TCC / Gid 0)
    // ========================================================================
    if (data.acao === 'atualizar_aluno') {
      var sheetAlunos = ss.getSheets()[0]; // Primeira aba: PRÉ TCC
      var values = sheetAlunos.getDataRange().getValues();
      var targetRow = -1;

      var searchNorm = normalizarTexto_(data.nome);
      var searchFirstWord = searchNorm.split(' ')[0];
      var fallbackRow = -1;

      for (var i = 0; i < values.length; i++) {
        var rowNorm = normalizarTexto_(values[i][0]);
        if (!rowNorm) continue;
        if (rowNorm === searchNorm) {
          targetRow = i + 1; // Match exato normalizado tem prioridade
          break;
        }
        if (fallbackRow === -1 && searchFirstWord && (rowNorm.split(' ')[0] === searchFirstWord || rowNorm.indexOf(searchFirstWord) !== -1)) {
          fallbackRow = i + 1;
        }
      }
      if (targetRow === -1) {
        targetRow = fallbackRow;
      }

      if (targetRow !== -1) {
        // Coluna 4 (D): Dashboard de Avanços
        if (data.linkDashboard !== undefined) {
          sheetAlunos.getRange(targetRow, 4).setValue(data.linkDashboard);
        }
        // Coluna 7 (G): Prazo de Entrega
        if (data.prazoEntrega !== undefined) {
          sheetAlunos.getRange(targetRow, 7).setValue(data.prazoEntrega);
        }
        // Coluna 8 (H): Status TCC
        if (data.status !== undefined) {
          sheetAlunos.getRange(targetRow, 8).setValue(data.status);
        }
        // Coluna 9 (I): Status Detalhe / Próximos Passos
        if (data.statusDetalhe !== undefined) {
          sheetAlunos.getRange(targetRow, 9).setValue(data.statusDetalhe);
        }
        // Coluna 18 (R): Link do Paper Overleaf
        if (data.linkOverleaf !== undefined) {
          sheetAlunos.getRange(targetRow, 18).setValue(data.linkOverleaf);
        }
        // Coluna 19 (S): GitHub Repository
        if (data.linkGithub !== undefined) {
          sheetAlunos.getRange(targetRow, 19).setValue(data.linkGithub);
        }

        return ContentService.createTextOutput(JSON.stringify({
          status: 'success',
          message: 'Orientando ' + data.nome + ' atualizado com sucesso na linha ' + targetRow
        })).setMimeType(ContentService.MimeType.JSON);
      } else {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Orientando ' + data.nome + ' não foi localizado na planilha principal.'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    // ========================================================================
    // CASO 2: DISPARO DE E-MAIL ISOLADO
    // ========================================================================
    if (data.acao === 'enviar_email') {
      enviarAtaPorEmail(data);
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'E-mail de ata enviado com sucesso.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // ========================================================================
    // CASO 3: GESTÃO DE DEMANDAS / CHECKPOINTS (Aba demandas-registro)
    // ========================================================================
    if (data.acao === 'criar_demanda' || data.acao === 'salvar_demanda') {
      var sheetDemandas = ss.getSheetByName('demandas-registro');
      if (!sheetDemandas) {
        sheetDemandas = ss.insertSheet('demandas-registro');
        sheetDemandas.appendRow([
          'ID', 'Data', 'Escopo / Aluno', 'Categoria', 'Título', 'Prazo', 'Critérios de Aceite', 'Orientações', 'Link Meet', 'Status', 'Criado Por', 'Data Registro'
        ]);
      }

      sheetDemandas.appendRow([
        data.id || ('DEM-' + Date.now().toString(36).toUpperCase()),
        data.data || '',
        data.alunoNome || data.escopo || '*',
        data.categoria || 'Geral',
        data.titulo || '',
        data.prazo || '',
        data.criterios || '',
        data.descricao || '',
        data.linkMeet || 'https://meet.google.com/cej-kkio-bpw?pli=1&authuser=1',
        data.status || 'Pendente',
        data.criadoPor || 'Prof. Dr. André Moraes',
        new Date()
      ]);

      var deveEnviarDemanda = (data.enviarEmail === true || data.enviarEmail === 'true' || data.enviarEmail === 1);
      if (deveEnviarDemanda) {
        enviarNotificacaoDemanda(data);
      }

      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Demanda registrada com sucesso na aba demandas-registro.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    if (data.acao === 'concluir_demanda' || data.acao === 'reabrir_demanda') {
      var targetId = String(data.demandaId || data.id || '').trim();
      if (!targetId) {
        throw new Error('Operação de demanda exige demandaId.');
      }
      var novoStatus = data.acao === 'concluir_demanda' ? 'Concluída' : 'Pendente';
      var sheetDem = ss.getSheetByName('demandas-registro');
      var foundDemanda = false;
      if (sheetDem) {
        var dValues = sheetDem.getDataRange().getValues();
        for (var d = 1; d < dValues.length; d++) {
          if (String(dValues[d][0]).trim() === targetId) {
            sheetDem.getRange(d + 1, 10).setValue(novoStatus); // Coluna Status
            foundDemanda = true;
            break;
          }
        }
      }
      if (!foundDemanda) {
        return ContentService.createTextOutput(JSON.stringify({
          status: 'error',
          message: 'Demanda ' + targetId + ' não localizada na aba demandas-registro.'
        })).setMimeType(ContentService.MimeType.JSON);
      }
      return ContentService.createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Demanda atualizada para ' + novoStatus + '.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    // ========================================================================
    // CASO 4: REGISTRO DE NOVA REUNIÃO DE ORIENTAÇÃO (Aba reunioes-registro)
    // ========================================================================
    if (data.acao !== 'registrar_reuniao' && data.acao !== 'gravar_reuniao') {
      throw new Error('Ação desconhecida: ' + data.acao);
    }
    if (!String(data.alunoNome || '').trim() || !data.data || !data.tipo) {
      throw new Error('Reunião exige alunoNome, data e tipo.');
    }
    var sheetReunioes = ss.getSheetByName('reunioes-registro');
    if (!sheetReunioes) {
      sheetReunioes = ss.insertSheet('reunioes-registro');
      sheetReunioes.appendRow([
        'Data', 'Hora', 'Aluno', 'Tipo', 'Pauta', 'Deliberações', 'Próximos Passos', 'Pendências Pactuadas', 'Itens Resolvidos', 'Data Registro'
      ]);
    }

    if (sheetReunioes.getMaxColumns() < 10) {
      sheetReunioes.insertColumnsAfter(sheetReunioes.getMaxColumns(), 10 - sheetReunioes.getMaxColumns());
    }
    var meetingRow = [
      data.data || '',
      data.hora || '',
      data.alunoNome || '',
      data.tipo || '',
      data.pauta || '',
      data.deliberacoes || '',
      data.proximosPassos || '',
      data.pendencias || '',
      data.itensResolvidos || '',
      new Date()
    ];
    var targetMeetingRow = -1;
    if (data.tipo === 'Banca de Defesa') {
      var meetings = sheetReunioes.getDataRange().getValues();
      for (var r = meetings.length - 1; r >= 1; r--) {
        var storedDate = meetings[r][0] instanceof Date
          ? Utilities.formatDate(meetings[r][0], ss.getSpreadsheetTimeZone(), 'dd/MM/yyyy')
          : String(meetings[r][0]);
        if (storedDate === String(data.data) &&
            nomesCorrespondem_(meetings[r][2], data.alunoNome) &&
            meetings[r][3] === data.tipo) {
          targetMeetingRow = r + 1;
          break;
        }
      }
    }
    if (targetMeetingRow > 0) {
      // Preserva hora e pendências ausentes em uma edição parcial do parecer.
      var oldRow = sheetReunioes.getRange(targetMeetingRow, 1, 1, 10).getValues()[0];
      [1, 7, 8].forEach(function(col) {
        var field = {1: 'hora', 7: 'pendencias', 8: 'itensResolvidos'}[col];
        if (data[field] === undefined) meetingRow[col] = oldRow[col];
      });
      sheetReunioes.getRange(targetMeetingRow, 1, 1, 10).setValues([meetingRow]);
    } else {
      sheetReunioes.appendRow(meetingRow);
    }

    var deveEnviar = (data.enviarEmail === true || data.enviarEmail === 'true' || data.enviarEmail === 1);
    if (deveEnviar) {
      enviarAtaPorEmail(data);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Reunião registrada com sucesso na aba reunioes-registro.'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Busca o e-mail institucional do orientando na primeira aba da planilha caso não tenha sido informado
 */
function buscarEmailOrientando(nome) {
  if (!nome) return '';
  var searchNorm = normalizarTexto_(nome);
  var searchFirstWord = searchNorm.split(' ')[0];
  if (searchFirstWord === 'marilia') {
    return 'stefenon79.marilia@gmail.com';
  }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheets()[0];
    var values = sheet.getDataRange().getValues();
    var fallbackEmail = '';

    for (var i = 1; i < values.length; i++) {
      var rowNorm = normalizarTexto_(values[i][0]);
      if (!rowNorm) continue;
      var email = (values[i][1] || '').toString().trim();
      if (!email || email.indexOf('@') === -1) continue;
      if (rowNorm === searchNorm) {
        return email;
      }
      if (!fallbackEmail && searchFirstWord && (rowNorm.split(' ')[0] === searchFirstWord || rowNorm.indexOf(searchFirstWord) !== -1)) {
        fallbackEmail = email;
      }
    }
    return fallbackEmail;
  } catch (e) {
    Logger.log('Erro ao buscar email do orientando: ' + e);
  }
  return '';
}

/**
 * Função utilitária para envio de notificação de nova demanda por e-mail
 */
function enviarNotificacaoDemanda(data) {
  var emailDestino = (data.alunoEmail || '').toString().trim();
  if (!emailDestino || emailDestino.indexOf('@') === -1) {
    emailDestino = buscarEmailOrientando(data.alunoNome || data.escopo);
  }

  if (!emailDestino) {
    Logger.log('Nenhum e-mail de destino válido encontrado para ' + (data.alunoNome || data.escopo));
    return;
  }

  var assunto = '📢 Nova Demanda de Orientação • IFSC Garopaba — ' + (data.titulo || 'Atividade');
  var meetUrl = data.linkMeet || 'https://meet.google.com/cej-kkio-bpw?pli=1&authuser=1';

  var corpo = 'Olá,\n\n' +
    'Uma nova demanda de orientação de TCC / Projeto Integrador foi cadastrada:\n\n' +
    '• Orientando / Escopo: ' + (data.alunoNome || 'Todos os Orientandos') + '\n' +
    '• Título: ' + (data.titulo || '') + '\n' +
    '• Prazo Limite: ' + (data.prazo || 'A combinar') + '\n\n' +
    'Critérios de Aceite:\n' +
    (data.criterios || 'Conforme alinhado em orientação.') + '\n\n' +
    'Orientações e Instruções:\n' +
    (data.descricao || 'Dar continuidade às entregas previstas.') + '\n\n' +
    'Sala Virtual do Google Meet para alinhamentos e dúvidas:\n' +
    meetUrl + '\n\n' +
    '---\n' +
    'Atenciosamente,\n' +
    'Prof. Dr. André Moraes\n' +
    'Instituto Federal de Santa Catarina (IFSC) — Câmpus Garopaba';

  MailApp.sendEmail({
    to: emailDestino,
    subject: assunto,
    body: corpo,
    name: 'Prof. André Moraes • IFSC Garopaba'
  });
}

/**
 * Função utilitária para envio da ata de reunião ao orientando com suporte a pendências, itens resolvidos e Google Meet
 */
function enviarAtaPorEmail(data) {
  var emailDestino = (data.alunoEmail || '').toString().trim();
  if (!emailDestino || emailDestino.indexOf('@') === -1) {
    emailDestino = buscarEmailOrientando(data.alunoNome);
  }

  if (!emailDestino) {
    Logger.log('Nenhum e-mail de destino válido encontrado para ' + data.alunoNome);
    return;
  }

  var assunto = 'Registro de Orientação • IFSC Garopaba — ' + (data.alunoNome || 'Orientando');
  var meetUrl = 'https://meet.google.com/cej-kkio-bpw?pli=1&authuser=1';

  // Texto Puro (fallback)
  var corpo = 'Olá,\n\n' +
    'Segue o registro da reunião de orientação realizada em ' + (data.data || '') + ' às ' + (data.hora || '') + ':\n\n' +
    '• Orientando(a): ' + (data.alunoNome || '') + '\n' +
    '• Tipo: ' + (data.tipo || 'Alinhamento') + '\n' +
    '• Pauta: ' + (data.pauta || 'Não informada') + '\n\n' +
    'Deliberações e Acordos Firmados:\n' +
    (data.deliberacoes || 'Conforme alinhado em reunião.') + '\n\n';

  if (data.itensResolvidos) {
    corpo += 'O que foi resolvido nesta reunião:\n' + data.itensResolvidos + '\n\n';
  }

  if (data.pendencias) {
    corpo += 'Pendências & Ações Pactuadas para o Próximo Encontro:\n' + data.pendencias + '\n\n';
  }

  if (data.proximosPassos) {
    corpo += 'Próximos Passos & Prazos:\n' + data.proximosPassos + '\n\n';
  }

  corpo += 'Sala Virtual do Google Meet para os próximos encontros:\n' + meetUrl + '\n\n' +
    '---\n' +
    'Atenciosamente,\n' +
    'Prof. Dr. André Moraes\n' +
    'Instituto Federal de Santa Catarina (IFSC) — Câmpus Garopaba';

  // Versão em HTML rica e profissional
  var htmlBody = '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">' +
    '<div style="background: #16a34a; padding: 20px 24px; color: #ffffff;">' +
      '<h2 style="margin: 0; font-size: 1.25rem; font-weight: 700;">Registro de Reunião de Orientação</h2>' +
      '<p style="margin: 4px 0 0; font-size: 0.85rem; opacity: 0.9;">Instituto Federal de Santa Catarina (IFSC) — Câmpus Garopaba</p>' +
    '</div>' +
    '<div style="padding: 24px;">' +
      '<p style="margin-top: 0;">Olá, <strong>' + (data.alunoNome || '') + '</strong>,</p>' +
      '<p style="color: #475569; font-size: 0.95rem;">Segue o resumo dos alinhamentos e deliberações acordados em nosso encontro de orientação:</p>' +

      '<div style="background: #f8fafc; border-left: 4px solid #16a34a; border-radius: 6px; padding: 12px 16px; margin: 16px 0; font-size: 0.9rem;">' +
        '<div><strong>Data e Horário:</strong> ' + (data.data || '') + ' às ' + (data.hora || '10:00') + '</div>' +
        '<div style="margin-top: 4px;"><strong>Tipo de Encontro:</strong> ' + (data.tipo || 'Alinhamento') + '</div>' +
        '<div style="margin-top: 4px;"><strong>Pauta:</strong> ' + (data.pauta || '') + '</div>' +
      '</div>' +

      '<div style="margin-top: 20px;">' +
        '<h3 style="color: #16a34a; font-size: 1rem; margin-bottom: 6px;">📋 Deliberações & Acordos Firmados:</h3>' +
        '<div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; font-size: 0.92rem; color: #14532d; white-space: pre-line;">' +
          (data.deliberacoes || 'Conforme alinhado durante a reunião.') +
        '</div>' +
      '</div>' +

      (data.itensResolvidos ? (
        '<div style="margin-top: 18px;">' +
          '<h3 style="color: #059669; font-size: 0.95rem; margin-bottom: 6px;">✅ O que foi resolvido nesta reunião:</h3>' +
          '<div style="background: rgba(16, 185, 129, 0.08); border-left: 3px solid #10b981; border-radius: 6px; padding: 10px 14px; font-size: 0.9rem; white-space: pre-line;">' +
            data.itensResolvidos +
          '</div>' +
        '</div>'
      ) : '') +

      (data.pendencias ? (
        '<div style="margin-top: 18px;">' +
          '<h3 style="color: #d97706; font-size: 0.95rem; margin-bottom: 6px;">⏳ Pendências & Ações Pactuadas para o Próximo Encontro:</h3>' +
          '<div style="background: rgba(245, 158, 11, 0.08); border-left: 3px solid #f59e0b; border-radius: 6px; padding: 10px 14px; font-size: 0.9rem; white-space: pre-line;">' +
            data.pendencias +
          '</div>' +
        '</div>'
      ) : '') +

      (data.proximosPassos ? (
        '<div style="margin-top: 18px;">' +
          '<h3 style="color: #0891b2; font-size: 0.95rem; margin-bottom: 6px;">🚀 Próxima Entrega / Prazo:</h3>' +
          '<div style="background: rgba(6, 182, 212, 0.08); border-left: 3px solid #06b6d4; border-radius: 6px; padding: 10px 14px; font-size: 0.9rem;">' +
            data.proximosPassos +
          '</div>' +
        '</div>'
      ) : '') +

      '<div style="margin-top: 24px; padding: 14px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; text-align: center;">' +
        '<p style="margin: 0 0 8px; font-size: 0.85rem; color: #64748b;">Sala Virtual Permanente para orientações:</p>' +
        '<a href="' + meetUrl + '" target="_blank" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; font-weight: 600; padding: 8px 16px; border-radius: 6px; font-size: 0.88rem;">' +
          '📹 Acessar Sala Google Meet' +
        '</a>' +
      '</div>' +

      '<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0 16px;">' +
      '<p style="font-size: 0.82rem; color: #64748b; margin: 0;">' +
        'Prof. Dr. André Moraes<br>' +
        'Instituto Federal de Santa Catarina (IFSC) — Câmpus Garopaba' +
      '</p>' +
    '</div>' +
  '</div>';

  MailApp.sendEmail({
    to: emailDestino,
    subject: assunto,
    body: corpo,
    htmlBody: htmlBody,
    name: 'Prof. André Moraes • IFSC Garopaba'
  });
}
