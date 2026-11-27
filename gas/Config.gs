/**
 * Configurações globais, esquema da planilha e utilitários do Meu Mercado.
 */

const SPREADSHEET_ID = '1W5KwS3z54ISDHtXDWQfuSHtH-0GeZD2Ga54UZD_B7T0';

const SHEETS = {
  ITENS_LISTA: 'ItensLista',
  COMPRAS: 'Compras',
  ITENS_COMPRA: 'ItensCompra',
  PRODUTOS: 'Produtos',
  CONFIGURACOES: 'Configuracoes',
};

const SCHEMAS = {
  [SHEETS.ITENS_LISTA]: [
    'id',
    'nome',
    'categoria',
    'quantidade',
    'unidade',
    'precoEstimado',
    'precoReal',
    'comprado',
    'mercado',
    'observacao',
    'criadoEm',
    'atualizadoEm',
  ],
  [SHEETS.COMPRAS]: [
    'id',
    'data',
    'mercado',
    'totalItens',
    'valorTotal',
    'formaPagamento',
    'observacao',
    'criadoEm',
  ],
  [SHEETS.ITENS_COMPRA]: [
    'id',
    'compraId',
    'nome',
    'categoria',
    'quantidade',
    'unidade',
    'precoUnitario',
    'subtotal',
  ],
  [SHEETS.PRODUTOS]: [
    'id',
    'nome',
    'categoria',
    'unidadePadrao',
    'ultimoPreco',
    'menorPreco',
    'ultimoMercado',
    'ultimaCompraEm',
  ],
  [SHEETS.CONFIGURACOES]: ['chave', 'valor'],
};

const DEFAULT_SETTINGS = {
  orcamentoMensal: 1500,
  mercadoPadrao: '',
};

/**
 * Abre a planilha configurada por ID.
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet}
 */
function getSpreadsheet_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

/**
 * Garante que todas as abas e cabeçalhos existam na planilha.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 */
function ensureSchema_(ss) {
  Object.keys(SCHEMAS).forEach(function (sheetName) {
    const headers = SCHEMAS[sheetName];
    let sheet = ss.getSheetByName(sheetName);
    let created = false;

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      created = true;
    }

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow === 0 || lastCol < headers.length) {
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setValues([headers]);
      headerRange
        .setFontWeight('bold')
        .setBackground('#065f46')
        .setFontColor('#ffffff');
      sheet.setFrozenRows(1);
    }

    if (created && sheetName === SHEETS.CONFIGURACOES) {
      sheet
        .getRange(2, 1, 2, 2)
        .setValues([
          ['orcamentoMensal', DEFAULT_SETTINGS.orcamentoMensal],
          ['mercadoPadrao', DEFAULT_SETTINGS.mercadoPadrao],
        ]);
    }
  });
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
  const p = prefix || 'id';
  const uuid = Utilities.getUuid().slice(0, 8);
  return p + '_' + Date.now().toString(36) + '_' + uuid;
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
 * Converte valor de célula de data para formato YYYY-MM-DD ou ISO.
 * @param {*} val
 * @return {string}
 */
function toDateString_(val) {
  if (val === null || val === undefined || val === '') {
    return '';
  }
  if (Object.prototype.toString.call(val) === '[object Date]') {
    if (isNaN(val.getTime())) return '';
    return Utilities.formatDate(val, 'America/Sao_Paulo', 'yyyy-MM-dd');
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  return str;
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

/**
 * Normaliza texto para comparação case-insensitive.
 * @param {string} str
 * @return {string}
 */
function normalizeText_(str) {
  return String(str || '').trim().toLowerCase();
}
