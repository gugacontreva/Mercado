/**
 * Ponto de entrada Web App e endpoints expostos para google.script.run.
 * Todos os endpoints retornam JSON stringificado { ok: true, data } ou { ok: false, error }.
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Meu Mercado — Gerenciador de Compras')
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

function apiGetBootstrap() {
  return executeApi_(function () {
    return getBootstrapData_();
  });
}

function apiAddListItem(payload) {
  return executeApi_(function () {
    return withLock_(function () {
      return addListItem_(payload);
    });
  });
}

function apiUpdateListItem(id, payload) {
  return executeApi_(function () {
    return withLock_(function () {
      return updateListItem_(id, payload);
    });
  });
}

function apiDeleteListItem(id) {
  return executeApi_(function () {
    return withLock_(function () {
      return deleteListItem_(id);
    });
  });
}

function apiClearBoughtItems() {
  return executeApi_(function () {
    return withLock_(function () {
      return clearBoughtItems_();
    });
  });
}

function apiFinalizePurchase(payload) {
  return executeApi_(function () {
    return withLock_(function () {
      return finalizePurchase_(payload);
    });
  });
}

function apiDeletePurchase(compraId) {
  return executeApi_(function () {
    return withLock_(function () {
      return deletePurchase_(compraId);
    });
  });
}

function apiRepeatPurchase(compraId) {
  return executeApi_(function () {
    return withLock_(function () {
      return repeatPurchase_(compraId);
    });
  });
}

function apiSaveProduct(payload) {
  return executeApi_(function () {
    return withLock_(function () {
      return saveProduct_(payload);
    });
  });
}

function apiDeleteProduct(id) {
  return executeApi_(function () {
    return withLock_(function () {
      return deleteProduct_(id);
    });
  });
}

function apiUpdateSettings(payload) {
  return executeApi_(function () {
    return withLock_(function () {
      return updateSettings_(payload);
    });
  });
}
