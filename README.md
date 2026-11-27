# Nosso Mercado Pepe — Gerenciador de Compras

Aplicação web em **React + TypeScript + Tailwind CSS** (com tema claro/escuro e rodapé animado com o logo React) empacotada para rodar diretamente no **Google Apps Script (`HtmlService`)**, usando o Google Sheets como banco de dados e com deploy automatizado via **GitHub Actions + Clasp**.

## Funcionalidades

1. **Produtos**: formulário para cadastrar o nome do produto (com bloqueio automático de duplicidades), preço (opcional) e mercado (opcional), além da opção de já marcar como *Precisa comprar*.
2. **Lista de Compras**: tabela com todos os produtos cadastrados, último preço, último mercado e coluna com checkbox **Precisa comprar**, além de botões para editar e excluir.
3. **Precisa Comprar**: tabela filtrada apenas com os itens marcados em *Precisa comprar*, contendo:
   - Checkbox **Comprado** que risca a linha inteira ao selecionar.
   - Coluna **Qtd. Comprada** que multiplica pelo valor unitário, calcula o **Subtotal** e atualiza o **Total previsto** em tempo real.
   - Botão **Editar** para atualizar preço e mercado caso encontre um valor melhor.
   - Botão **Concluir itens riscados** (com confirmação em modal) mantendo os produtos salvos no catálogo.
4. **Cota do Café**: aba separada com exatamente as mesmas funções do sistema (`Produtos`, `Lista de Compras` e `Precisa Comprar`), além das colunas opcionais **Qtd. Base** e **Qtd. Precisa**, persistida em uma aba própria na planilha (`CotaCafe`).
5. **Modais Customizados (`ConfirmModal` e `AlertModal`)**: todas as advertências, confirmações de exclusão/remoção e avisos de ação/erro usam caixas modais próprias da aplicação, sem diálogos nativos do navegador.

## Planilha (Banco de Dados)

- **ID da Planilha**: `1W5KwS3z54ISDHtXDWQfuSHtH-0GeZD2Ga54UZD_B7T0`
- Aba `Produtos` criada automaticamente por `gas/Config.gs` com as colunas: `id`, `nome`, `preco`, `mercado`, `quantidadeComprada`, `precisaComprar`, `comprado`, `criadoEm`, `atualizadoEm`.
- Aba `CotaCafe` criada automaticamente por `gas/Config.gs` com as colunas: `id`, `nome`, `preco`, `mercado`, `quantidadeBase`, `quantidadePrecisa`, `quantidadeComprada`, `precisaComprar`, `comprado`, `criadoEm`, `atualizadoEm`.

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
