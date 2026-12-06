# TP CRM

CRM B2B demonstrativo e local-first para portfólio profissional. A interface inicial apresenta um dashboard comercial responsivo, leads, contatos, empresas, oportunidades/pipeline, atividades e chamados fictícios; os registros persistem no navegador. Os dados são fictícios; não informe dados pessoais ou confidenciais.

## Execução

Requisitos: Node.js 22 LTS e npm.

```bash
npm ci
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

O deploy estático usa caminhos relativos e será hospedado sob GitHub Pages. A aplicação não envia registros a um servidor. Os registros core e as oportunidades persistem no IndexedDB por Dexie; se houver dados legados, são migrados do LocalStorage na primeira abertura. Depois da migração, as gravações de registros usam IndexedDB.

## Acesso demonstrativo

Credenciais: `demo@example.com` / `Demo@123`. O botão “Explorar demonstração” permite entrar sem digitar. O login e os seis perfis são simulações no cliente; consulte `docs/SECURITY_LIMITATIONS.md`.

## Status

Consulte [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) para escopo entregue e pendências. A imagem [public/reference-dashboard.svg](public/reference-dashboard.svg) é referência visual recebida, não captura de uma aplicação funcional.
