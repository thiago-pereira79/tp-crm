# Limitações de segurança e privacidade

- TP CRM é uma demonstração educacional. Login, perfis e autorização rodam somente no cliente e não protegem dados reais.
- Credenciais públicas: `demo@example.com` / `Demo@123`. Nunca reutilize essas credenciais.
- Registros fictícios são gravados em IndexedDB no navegador/dispositivo local. A opção de sessão usa `sessionStorage`.
- A aplicação não tem backend, sincronização, contas reais, criptografia de dados em repouso, trilha de auditoria completa nem controle de acesso confiável.
- Não informe dados pessoais, financeiros, de saúde ou confidenciais. Limpar o armazenamento do navegador remove a base local.
- A migração lê versões legadas de LocalStorage; depois da migração, mudanças de CRM vão para IndexedDB.

## Autorização simulada

`src/authorization.ts` centraliza permissões demonstrativas por perfil e nega por padrão atores desconhecidos ou ações não catalogadas. Os serviços de escrita, importação, mesclagem, backup, reset e configuração SLA consultam essa política antes da mutação. A UI reutiliza a mesma matriz para menu e busca. Isso reduz inconsistências de produto, mas não protege dados contra quem controla o navegador: perfil, código JavaScript e IndexedDB podem ser alterados localmente. Uma aplicação real precisaria autenticar e autorizar as operações num backend confiável.
