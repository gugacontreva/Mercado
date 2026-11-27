/**
 * Camada de acesso a dados (CRUD) em cima das abas do Google Sheets.
 */

/**
 * Obtém a aba já garantindo o esquema criado.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @return {GoogleAppsScript.Spreadsheet.Sheet}
 */
function getSheet_(ss, sheetName) {
  ensureSchema_(ss);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Aba não encontrada: ' + sheetName);
  }
  return sheet;
}

/**
 * Lê todas as linhas de uma aba como objetos tipados pelas colunas do schema.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @return {Array<Object>}
 */
function readAllObjects_(ss, sheetName) {
  const sheet = getSheet_(ss, sheetName);
  const headers = SCHEMAS[sheetName];
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  const rows = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const hasAnyValue = row.some(function (cell) {
      return cell !== '' && cell !== null && cell !== undefined;
    });
    if (!hasAnyValue) {
      continue;
    }

    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c];
    }
    rows.push(obj);
  }

  return rows;
}

/**
 * Converte um objeto para array na ordem exata do schema da aba.
 * @param {string} sheetName
 * @param {Object} obj
 * @return {Array<*>}
 */
function objectToRow_(sheetName, obj) {
  const headers = SCHEMAS[sheetName];
  return headers.map(function (key) {
    const val = obj[key];
    return val === undefined || val === null ? '' : val;
  });
}

/**
 * Adiciona um registro ao final da aba.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {Object} obj
 * @return {Object}
 */
function appendObject_(ss, sheetName, obj) {
  appendObjects_(ss, sheetName, [obj]);
  return obj;
}

/**
 * Adiciona múltiplos registros em lote (batch setValues) ao final da aba.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {Array<Object>} objs
 * @return {Array<Object>}
 */
function appendObjects_(ss, sheetName, objs) {
  if (!objs || objs.length === 0) {
    return [];
  }
  const sheet = getSheet_(ss, sheetName);
  const headers = SCHEMAS[sheetName];
  const rows = objs.map(function (obj) {
    return objectToRow_(sheetName, obj);
  });
  const startRow = Math.max(sheet.getLastRow() + 1, 2);
  sheet.getRange(startRow, 1, rows.length, headers.length).setValues(rows);
  return objs;
}

/**
 * Atualiza uma linha localizada pelo campo id (coluna 1).
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {string} id
 * @param {function(Object): Object} updaterFn
 * @return {Object}
 */
function updateRowById_(ss, sheetName, id, updaterFn) {
  const sheet = getSheet_(ss, sheetName);
  const headers = SCHEMAS[sheetName];
  const lastRow = sheet.getLastRow();

  if (lastRow <= 1) {
    throw new Error('Registro não encontrado: ' + id);
  }

  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) {
      const current = {};
      for (let c = 0; c < headers.length; c++) {
        current[headers[c]] = values[i][c];
      }
      const updated = updaterFn(current);
      const nextRow = objectToRow_(sheetName, updated);
      sheet.getRange(i + 2, 1, 1, headers.length).setValues([nextRow]);
      return updated;
    }
  }

  throw new Error('Registro não encontrado: ' + id);
}

/**
 * Remove uma única linha pelo id (coluna 1).
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {string} id
 * @return {boolean}
 */
function deleteRowById_(ss, sheetName, id) {
  const sheet = getSheet_(ss, sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return false;
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
      return true;
    }
  }
  return false;
}

/**
 * Remove todas as linhas que satisfaçam o predicado, sempre em ordem decrescente.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} sheetName
 * @param {function(Object): boolean} predicateFn
 * @return {Array<Object>} Registros removidos
 */
function deleteRowsByPredicate_(ss, sheetName, predicateFn) {
  const sheet = getSheet_(ss, sheetName);
  const headers = SCHEMAS[sheetName];
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  const rowsToDelete = [];
  const removedObjects = [];

  for (let i = 0; i < values.length; i++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[i][c];
    }
    if (predicateFn(obj)) {
      rowsToDelete.push(i + 2);
      removedObjects.push(obj);
    }
  }

  for (let j = rowsToDelete.length - 1; j >= 0; j--) {
    sheet.deleteRow(rowsToDelete[j]);
  }

  return removedObjects;
}

/**
 * Atualiza ou insere uma chave na aba Configuracoes.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss
 * @param {string} key
 * @param {*} value
 */
function upsertKeyValue_(ss, key, value) {
  const sheet = getSheet_(ss, SHEETS.CONFIGURACOES);
  const lastRow = sheet.getLastRow();

  if (lastRow > 1) {
    const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) === String(key)) {
        sheet.getRange(i + 2, 2).setValue(value);
        return;
      }
    }
  }

  const nextRow = Math.max(lastRow + 1, 2);
  sheet.getRange(nextRow, 1, 1, 2).setValues([[key, value]]);
}
