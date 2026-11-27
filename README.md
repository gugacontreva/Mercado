# Nosso Mercado Pepe — Gerenciador de Compras

Aplicação web em **React + TypeScript + Tailwind CSS** (com suporte a tema claro e escuro) empacotada para rodar diretamente no **Google Apps Script (`HtmlService`)**, usando o Google Sheets como banco de dados e com deploy automatizado via **GitHub Actions + Clasp**.

## Funcionalidades

1. **Produtos**: formulário para cadastrar o nome do produto, o preço e o mercado da última compra (com opção de já marcar como *Precisa comprar*).
2. **Lista de Compras**: tabela com todos os produtos cadastrados, último preço, último mercado e coluna com checkbox **Precisa comprar**, além de botões para editar e excluir.
3. **Precisa Comprar**: tabela filtrada apenas com os itens marcados em *Precisa comprar*, contendo:
   - Checkbox **Comprado** que risca a linha inteira ao selecionar.
   - Botão **Editar** para atualizar preço e mercado caso encontre um valor melhor.
   - Botão para concluir os itens riscados mantendo os produtos salvos no catálogo.
4. **Caixa Modal de Avisos (`AlertModal`)**: exibe mensagens de erro e confirmação de todas as ações com botão **Fechar**.

## Planilha (Banco de Dados)

- **ID da Planilha**: `1W5KwS3z54ISDHtXDWQfuSHtH-0GeZD2Ga54UZD_B7T0`
- Aba `Produtos` com as colunas: `id`, `nome`, `preco`, `mercado`, `precisaComprar`, `comprado`, `criadoEm`, `atualizadoEm` (criada e migrada automaticamente por `gas/Config.gs`).

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Fora do Google Apps Script, o app usa automaticamente o **Modo Local** (`src/services/mockStore.ts`) persistido no `localStorage`.

## Build para Google Apps Script

```bash
npm run build
```

Gera `dist/index.html` em arquivo único inline e copia com `gas/*` para `dist-gas/`.

## Deploy Automático (GitHub Actions)

O workflow `.github/workflows/deploy.yml` faz `clasp push --force` e redeploy no `ID_VERSAOATUAL_API` usando os secrets `ID_PROJETO_GAS`, `ID_VERSAOATUAL_API` e `TOKEN_CLASPRC`.
