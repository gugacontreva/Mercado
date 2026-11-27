# Meu Mercado — Gerenciador de Compras

Aplicação web em **React + TypeScript + Tailwind CSS** empacotada para rodar diretamente no **Google Apps Script (`HtmlService`)**, usando uma planilha do Google Sheets como banco de dados e com deploy automatizado via **GitHub Actions + Clasp**.

## Planilha (Banco de Dados)

- **ID da Planilha**: `1W5KwS3z54ISDHtXDWQfuSHtH-0GeZD2Ga54UZD_B7T0`
- As seguintes abas são criadas e formatadas automaticamente no primeiro acesso pelo backend (`gas/Config.gs`):
  - `ItensLista`: itens ativos da lista de compras.
  - `Compras`: cabeçalho das compras finalizadas (data, mercado, total, pagamento).
  - `ItensCompra`: itens detalhados de cada compra finalizada.
  - `Produtos`: catálogo com último preço, menor preço pago e último mercado.
  - `Configuracoes`: orçamento mensal (`orcamentoMensal`) e mercado padrão (`mercadoPadrao`).

## Estrutura do Projeto

- `src/` — Frontend React (Lista de Compras, Histórico, Dashboard Financeiro e Catálogo de Produtos).
- `gas/` — Backend Google Apps Script (`appsscript.json`, `Code.gs`, `Config.gs`, `Repository.gs`, `Services.gs`).
- `scripts/build-gas.mjs` — Copia o `dist/index.html` (bundle único inline gerado pelo `vite-plugin-singlefile`) junto com `gas/*` para `dist-gas/`.
- `.github/workflows/deploy.yml` — Pipeline de CI/CD para push e redeploy automático no Apps Script.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Quando executado fora do Google Apps Script, o frontend ativa automaticamente o **Modo Local** (`src/services/mockStore.ts`), salvando os dados no `localStorage` com itens iniciais de exemplo.

## Build para Google Apps Script

```bash
npm run build
```

Esse comando executa `tsc --noEmit`, gera o arquivo único `dist/index.html` e monta a pasta pronta para deploy em `dist-gas/`.

## Deploy Automático (GitHub Actions)

O workflow `.github/workflows/deploy.yml` executa a cada push na branch `main` (ou manualmente via *workflow_dispatch*) usando os secrets:

- `ID_PROJETO_GAS`: Script ID do projeto no Google Apps Script.
- `ID_VERSAOATUAL_API`: Deployment ID existente (`@exec`) onde o redeploy será aplicado sem alterar a URL publicada.
- `TOKEN_CLASPRC`: Conteúdo do seu `~/.clasprc.json` (JSON puro ou codificado em base64).

> **Permissão de acesso Web App**: por padrão `gas/appsscript.json` está configurado com `"access": "ANYONE_ANONYMOUS"` e `"executeAs": "USER_DEPLOYING"`. Caso queira restringir apenas à sua conta Google, altere `"access"` para `"MYSELF"`.
