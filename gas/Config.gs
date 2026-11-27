/**
 * Configurações globais, esquema da planilha e utilitários do Nosso Mercado Pepe.
 */

const SPREADSHEET_ID = '1W5KwS3z54ISDHtXDWQfuSHtH-0GeZD2Ga54UZD_B7T0';

const SHEETS = {
  PRODUTOS: 'Produtos',
  COTA_CAFE: 'CotaCafe',
};

const PRODUCT_COLUMNS = [
  'id',
  'nome',
  'preco',
  'mercado',
  'quantidadeComprada',
  'precisaComprar',
  'comprado',
  'criadoEm',
  'atualizadoEm',
];

const COTA_CAFE_COLUMNS = [
  'id',
  'nome',
  'preco',
  'mercado',
  'quantidadeBase',
  'quantidadePrecisa',
  'quantidadeComprada',
  'precisaComprar',
  'comprado',
  'criadoEm',
  'atualizadoEm',
];

const SCHEMAS = {
  [SHEETS.PRODUTOS]: PRODUCT_COLUMNS,
  [SHEETS.COTA_CAFE]: COTA_CAFE_COLUMNS,
};

/**
 * Resolve o nome da aba conforme o escopo informado ('mercado' | 'cafe').
 * @param {string=} scope
 * @return {string}
 */
function resolveSheetName_(scope) {
  return scope === 'cafe' ? SHEETS.COTA_CAFE : SHEETS.PRODUTOS;
}

/**
 * Abre a planilha configurada por ID.
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet}
 */
function getSpreadsheet_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * Garante que todas as abas (Produtos e CotaCafe) e seus cabeçalhos existam.
 * Migra automaticamente esquemas anteriores preservando os dados.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 */
function ensureSchema_(ss) {
  Object.keys(SCHEMAS).forEach(function (sheetName) {
    ensureSheetSchema_(ss, sheetName, SCHEMAS[sheetName]);
  });
}

/**
 * Garante o esquema de uma aba específica.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {Array<string>} targetHeaders
 */
function ensureSheetSchema_(ss, sheetName, targetHeaders) {
  let sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow === 0) {
    formatHeaderRow_(sheet, targetHeaders);
    return;
  }

  const currentHeaders = sheet
    .getRange(1, 1, 1, Math.max(lastCol, 1))
    .getValues()[0]
    .map(function (h) {
      return String(h || '').trim();
    });

  const alreadyMatches =
    currentHeaders.length >= targetHeaders.length &&
    targetHeaders.every(function (h, idx) {
      return currentHeaders[idx] === h;
    });

  if (alreadyMatches) {
    return;
  }

  // Migração automática do esquema anterior preservando os dados existentes
  if (lastRow > 1 && currentHeaders.length > 0) {
    const oldValues = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();
    const headerIdx = {};
    currentHeaders.forEach(function (h, i) {
      if (h) headerIdx[h] = i;
    });

    const getField = function (row, candidates, fallback) {
      for (let i = 0; i < candidates.length; i++) {
        const idx = headerIdx[candidates[i]];
        if (idx !== undefined && row[idx] !== '' && row[idx] !== undefined) {
          return row[idx];
        }
      }
      return fallback;
    };

    const migratedRows = [];
    const nowIso = new Date().toISOString();

    for (let r = 0; r < oldValues.length; r++) {
      const row = oldValues[r];
      const hasAnyValue = row.some(function (cell) {
        return cell !== '' && cell !== null && cell !== undefined;
      });
      if (!hasAnyValue) continue;

      const id = String(getField(row, ['id'], '') || generateId_('prod'));
      const nome = String(getField(row, ['nome'], '')).trim();
      if (!nome) continue;

      const preco = Math.max(
        0,
        toNumber_(getField(row, ['preco', 'ultimoPreco'], 0), 0)
      );
      const mercado = String(
        getField(row, ['mercado', 'ultimoMercado'], '')
      ).trim();
      const quantidadeBase = String(
        getField(row, ['quantidadeBase'], '')
      ).trim();
      const quantidadePrecisa = String(
        getField(row, ['quantidadePrecisa'], '')
      ).trim();
      const quantidadeComprada = toQuantity_(
        getField(row, ['quantidadeComprada'], 1),
        1
      );
      const precisaComprar = toBoolean_(
        getField(row, ['precisaComprar'], false)
      );
      const comprado = precisaComprar
        ? toBoolean_(getField(row, ['comprado'], false))
        : false;
      const criadoEm =
        toIsoString_(getField(row, ['criadoEm', 'ultimaCompraEm'], '')) ||
        nowIso;
      const atualizadoEm =
        toIsoString_(getField(row, ['atualizadoEm'], '')) || nowIso;

      const recordMap = {
        id: id,
        nome: nome,
        preco: preco,
        mercado: mercado,
        quantidadeBase: quantidadeBase,
        quantidadePrecisa: quantidadePrecisa,
        quantidadeComprada: quantidadeComprada,
        precisaComprar: precisaComprar,
        comprado: comprado,
        criadoEm: criadoEm,
        atualizadoEm: atualizadoEm,
      };

      migratedRows.push(
        targetHeaders.map(function (colName) {
          return recordMap[colName] !== undefined ? recordMap[colName] : '';
        })
      );
    }

    sheet.clearContents();
    formatHeaderRow_(sheet, targetHeaders);
    if (migratedRows.length > 0) {
      sheet
        .getRange(2, 1, migratedRows.length, targetHeaders.length)
        .setValues(migratedRows);
    }
    return;
  }

  formatHeaderRow_(sheet, targetHeaders);
}

/**
 * Escreve e formata o cabeçalho na linha 1.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {Array<string>} headers
 */
function formatHeaderRow_(sheet, headers) {
  const headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setFontWeight('bold')
    .setBackground('#065f46')
    .setFontColor('#ffffff');
  sheet.setFrozenRows(1);
}

/**
 * Executa uma função crítica sob LockService para evitar condições de corrida.
 * @param {function(): *} fn
 * @return {*}
 */
function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/**
 * Gera um identificador único legível.
 * @param {string} prefix
 * @return {string}
 */
function generateId_(prefix) {
  const p = prefix || 'prod';
  const uuid = Utilities.getUuid().slice(0, 8);
  return p + '_' + Date.now().toString(36) + '_' + uuid;
}

/**
 * Normaliza o nome do produto para evitar duplicidades (ignora acentos, maiúsculas e espaços extras).
 * @param {string} str
 * @return {string}
 */
function normalizeNameKey_(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converte valores (Date, string, etc.) para string ISO segura para JSON.
 * @param {*} val
 * @return {string}
 */
function toIsoString_(val) {
  if (val === null || val === undefined || val === '') {
    return '';
  }
  if (Object.prototype.toString.call(val) === '[object Date]') {
    return isNaN(val.getTime()) ? '' : val.toISOString();
  }
  return String(val);
}

/**
 * Converte qualquer entrada para número finito.
 * @param {*} val
 * @param {number} fallback
 * @return {number}
 */
function toNumber_(val, fallback) {
  const fb = typeof fallback === 'number' ? fallback : 0;
  if (val === null || val === undefined || val === '') {
    return fb;
  }
  if (typeof val === 'number') {
    return isFinite(val) ? val : fb;
  }
  const normalized = String(val).trim().replace(',', '.');
  const parsed = Number(normalized);
  return isFinite(parsed) ? parsed : fb;
}

/**
 * Converte quantidade comprada (>= 0) mantendo fallback quando vazio.
 * @param {*} val
 * @param {number} fallback
 * @return {number}
 */
function toQuantity_(val, fallback) {
  const fb = typeof fallback === 'number' ? fallback : 1;
  if (val === null || val === undefined || val === '') {
    return fb;
  }
  return Math.max(0, Math.round(toNumber_(val, fb) * 100) / 100);
}

/**
 * Converte valor de célula para boolean.
 * @param {*} val
 * @return {boolean}
 */
function toBoolean_(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  const s = String(val || '').trim().toLowerCase();
  return s === 'true' || s === 'sim' || s === '1' || s === 'verdadeiro';
}
