# Relatório QA — etapa atual

Executado em ambiente local após instalar dependências a partir do lockfile.

- `npm run typecheck`: passou.
- `npm run lint`: passou.
- `npm run test`: passou, 6 testes unitários (centavos inteiros, busca, conversão, deduplicação e persistência IndexedDB).
- `npm run build`: passou. Build atual: entrada JS 294,51 kB minificada (92,42 kB gzip); gráfico em chunk separado de 409,71 kB (116,99 kB gzip).
- `npm audit`: zero vulnerabilidades.
- Navegador: login por perfil e entrada rápida; criação de lead; verificação do contato convertido vinculado à empresa; restauração dos registros fictícios. Suíte Playwright Chromium: 4 testes passaram, com perfis, conversão/persistência, pipeline e atendimento.

Pendências: teste visual em mobile/desktop formal, teste automatizado de exportação, navegação completa dos módulos ainda no roadmap, compatibilidade Chromium/Firefox/WebKit e validação real do deploy Pages.
