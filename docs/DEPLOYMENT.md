# Publicação no GitHub Pages

O Vite usa `base: './'`; a aplicação não usa rotas de servidor e os assets são relativos. O workflow `.github/workflows/deploy.yml` executa `npm ci`, lint, typecheck, testes e build antes de disponibilizar o artefato. O job de publicação só inicia após `verify` passar e tem apenas `pages: write` e `id-token: write`.

## Configuração necessária no GitHub

1. Enviar o repositório para o GitHub (nenhum remoto está configurado neste checkout).
2. Em **Settings → Pages**, selecionar publicação por **GitHub Actions**.
3. Fazer push para a branch `main` ou executar manualmente o workflow.
4. Conferir o endereço publicado na execução do workflow; não existe URL pública validada ainda.

O pipeline não foi executado no GitHub neste ambiente. A verificação local de `npm run build` passou.
