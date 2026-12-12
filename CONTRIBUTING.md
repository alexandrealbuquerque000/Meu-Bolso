# Contribuindo com o Meu Bolso

Obrigado pelo interesse! Este é um projeto pessoal, mas correções e
sugestões são bem-vindas.

## Antes de começar

- **Nunca** inclua dados financeiros reais, backups pessoais ou chaves em
  issues, commits ou pull requests. Use dados de exemplo.
- O app é 100% local: nenhuma mudança pode enviar dados do usuário para
  servidor, analytics ou terceiros.

## Fluxo

1. Abra uma issue descrevendo o problema ou a sugestão (há modelos prontos).
2. Faça um fork e crie uma branch curta e descritiva.
3. Rode localmente: `npm ci`, `npm test` e `npm run build` precisam passar.
4. Código e comentários em português (pt-BR), seguindo o estilo existente.
5. Atualize o `CHANGELOG.md` na seção da próxima versão.
6. Abra o pull request explicando o que mudou e como testou.

## Padrões

- Cálculos financeiros ficam em `src/utils/finance.ts`, com teste em
  `finance.test.ts` para cada comportamento novo ou corrigido.
- Persistência e backup ficam em `src/utils/storage.ts`; todo dado que
  entra (importação, cofre, pasta) passa por `validarBackup`.
- Não quebre funções existentes nem o formato do backup sem migração.
