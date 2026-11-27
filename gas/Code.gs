/**
 * Ponto de entrada Web App e endpoints expostos para google.script.run.
 * Todos os endpoints retornam JSON stringificado { ok: true, data } ou { ok: false, error }.
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Nosso Mercado Pepe — Gerenciador de Compras')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function executeApi_(fn) {
  try {
    const data = fn();
    return JSON.stringify({ ok: true, data: data });
  } catch (err) {
    const message = err && err.message ? err.message : String(err);
    return JSON.stringify({ ok: false, error: message });
  }
}

function apiGetAllData() {
  return executeApi_(function () {
    return getAllData_();
  });
}

function apiGetProducts(scope) {
  return executeApi_(function () {
    return getProducts_(scope);
  });
}

function apiAddProduct(payload, scope) {
  return executeApi_(function () {
    return withLock_(function () {
      return addProduct_(payload, scope);
    });
  });
}

function apiUpdateProduct(id, payload, scope) {
  return executeApi_(function () {
    return withLock_(function () {
      return updateProduct_(id, payload, scope);
    });
  });
}

function apiDeleteProduct(id, scope) {
  return executeApi_(function () {
    return withLock_(function () {
      return deleteProduct_(id, scope);
    });
  });
}

function apiClearPurchasedFlags(scope) {
  return executeApi_(function () {
    return withLock_(function () {
      return clearPurchasedFlags_(scope);
    });
  });
}
