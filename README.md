<div align="center">

# 💰 Meu Bolso

**Controle financeiro pessoal simples, visual e 100% privado — direto no navegador, de qualquer lugar.**

[![CI](https://github.com/alexandrealbuquerque000/Meu-Bolso/actions/workflows/ci.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Meu-Bolso/actions/workflows/ci.yml)
[![Deploy](https://github.com/alexandrealbuquerque000/Meu-Bolso/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Meu-Bolso/actions/workflows/deploy-pages.yml)
![Versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-emerald)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

### ▶️ [Abrir o Meu Bolso](https://alexandrealbuquerque000.github.io/Meu-Bolso/)

Sem cadastro, sem login, sem instalar nada. Funciona no celular e no computador.

</div>

## O que ele faz

| Função | Como ajuda |
|---|---|
| 💼 Salário e rendas | Registre salário, adiantamento, horas extras e renda extra do mês |
| 🛒 Gastos por categoria | Casa, mercado, comida, transporte, saúde, lazer e outros, com gráfico de distribuição |
| 💳 Cartão de crédito | Compras parceladas mês a mês, total da fatura, parcelas futuras e adiantamento de parcelas |
| 📈 Investimentos | Poupança/caixinha e CDB/Tesouro separados dos gastos, com % da renda guardada |
| 🔁 Contas fixas | Copie os lançamentos fixos do mês anterior em um toque |
| 🌡️ Termômetro do mês | Veja se o mês está saudável, apertado ou no vermelho |
| 📅 Resumo anual | Receitas, gastos, cartão e investimentos mês a mês no ano |
| 📄 Relatório em PDF | Gere o resumo do mês ou do ano para guardar ou imprimir |
| 🙈 Ocultar valores | Esconda os números com um toque ao usar em público |
| 🌙 Tema claro/escuro | Do jeito que seus olhos preferirem |

## 🔒 Privacidade: seus dados são só seus

- **Nada sai do seu aparelho.** Não há servidor, conta nem envio de dados: os lançamentos ficam salvos **no navegador** (localStorage + cofre local IndexedDB/OPFS).
- Como os dados moram no navegador, **limpar os dados do site apaga os lançamentos** — por isso o backup abaixo é importante.
- Nenhuma chave de API é necessária e nenhuma é usada.

## 💾 Backup e troca de aparelho

Em **Backup Local e Dados** dentro do app:

1. **Baixar arquivo de backup (.json)** — cópia completa para guardar onde quiser.
2. **Restaurar arquivo de backup** — importa o `.json` em outro aparelho/navegador. O arquivo é validado antes de substituir qualquer dado.
3. **Pasta de backup automático** (navegadores compatíveis, ex.: Chrome no computador) — salva e lê o backup sozinho na pasta que você escolher.

Recomendação: baixe um backup de vez em quando e guarde em local seguro. Quem tiver o arquivo tem seus dados — trate como documento financeiro.

## 🚀 Como rodar localmente (desenvolvimento)

Pré-requisito: Node.js 20+.

```bash
npm ci        # instala as dependências travadas no package-lock.json
npm run dev   # sobe o site em http://localhost:3000
npm test      # testes da lógica financeira e do backup
npm run build # gera a versão de produção em dist/
```

## 🧱 Estrutura do projeto

```
src/
  App.tsx              # tela principal e estado do app
  types.ts             # tipos compartilhados (lançamento, métricas, backup)
  components/          # cartões, listas e janelas (modais)
  utils/
    finance.ts         # cálculos: métricas, parcelas, categorias, resumo anual
    finance.test.ts    # testes dos cálculos
    storage.ts         # persistência local, cofre, backup e validação
    storage.test.ts    # testes da validação de backup
    pdf.ts             # relatório em PDF
    pwa.ts             # instalação como app (PWA)
.github/workflows/     # CI (testes+build) e deploy no GitHub Pages
```

Stack: React 19 + TypeScript + Vite + Tailwind CSS. Site estático publicado no GitHub Pages com base `/Meu-Bolso/`.

## 🏷️ Versões

Versionamento semântico, com o histórico em [CHANGELOG.md](CHANGELOG.md) e releases no GitHub a cada versão.

## 🤝 Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Relatos de problema e sugestões pelos modelos de issue do repositório — **nunca cole dados financeiros reais** em issues.

## 📄 Licença

[MIT](LICENSE) © 2020 Alexandre Albuquerque.
