# Changelog

Todas as mudanças relevantes deste projeto são registradas aqui, seguindo
[versionamento semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-12-12

Primeira versão pública como site, a partir do app criado no Google AI Studio.

### Adicionado
- Site publicado no GitHub Pages, sem login e sem instalação.
- CI com testes e build a cada push/pull request, e deploy automático no Pages.
- Validação completa do backup importado/carregado: lançamento inválido é
  descartado e arquivo inválido não apaga os dados atuais.
- Testes da validação de backup (`storage.test.ts`).
- README, CONTRIBUTING, SECURITY, LICENSE MIT e modelos de issue/PR.

### Corrigido
- Parcelas de compra no cartão agora somam exatamente o total digitado
  (distribuição em centavos, sem parcela zerada nem centavo inventado).
- Resumo anual passa a contar no total de crédito também investimento
  pago no cartão.

### Removido
- Dependências não usadas do modelo do AI Studio (`@google/genai`,
  `express`, `dotenv`, `motion`) e o HTML legado em `public/assets/aistudio`,
  que não era referenciado pelo app. Nenhuma função do app foi removida.
