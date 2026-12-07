# Avisos e licenças de terceiros

Este arquivo registra metadados de licença observados no `package-lock.json` e os recursos de terceiros identificados no checkout. Ele não substitui os textos de licença distribuídos pelos próprios projetos, não é parecer jurídico e não declara compatibilidade automática de todas as licenças.

## Dependências diretas de execução

| Pacote | Versão travada | Licença declarada no lockfile |
| --- | ---: | --- |
| `@vitejs/plugin-react` | 6.3.1 | MIT |
| `dexie` | 4.4.7 | Apache-2.0 |
| `dexie-react-hooks` | 4.4.0 | Apache-2.0 |
| `lucide-react` | 0.468.0 | ISC |
| `react` | 18.3.1 | MIT |
| `react-dom` | 18.3.1 | MIT |
| `recharts` | 3.11.3 | MIT |
| `typescript` | 5.7.3 | Apache-2.0 |
| `vite` | 8.4.1 | MIT |

Os metadados do lockfile também identificam, entre as dependências de desenvolvimento e transitivas, Apache-2.0, BlueOak-1.0.0, BSD-2-Clause, BSD-3-Clause, ISC, MIT, MPL-2.0 e `MIT AND ISC AND BSD-3-Clause`. Os avisos e condições das dependências devem ser conferidos na distribuição de cada pacote. O lockfile é o inventário reproduzível de nomes e versões para essa conferência.

## Ícones, fontes e imagens

- Os ícones da interface são importados de `lucide-react` (ISC); o pacote inclui o aviso e os termos da licença upstream.
- Não foram encontrados arquivos de fontes ou imagens raster em `src/` ou `public/`. A interface usa pilhas de fontes do sistema; não baixa uma família tipográfica do runtime.
- `public/reference-dashboard.svg` está no repositório como referência conceitual e não é carregado como substituto da interface. O checkout não registra a autoria ou licença de origem desse SVG. Sua origem e autorização de redistribuição devem ser confirmadas antes de publicar o repositório; o arquivo foi preservado e não se atribui sua autoria ao TP CRM neste aviso.
- As capturas em `docs/evidence/` são evidências locais do TP CRM geradas durante validações registradas nos documentos de QA. Elas mostram dados fictícios.

## Aviso de copyright preexistente

A versão anterior do `LICENSE` continha a linha `Copyright (c) 2026 TP CRM contributors`. O arquivo de licença foi atualizado para o texto MIT solicitado pelo responsável do projeto, com `Copyright (c) 2026 Thiago Pereira`. A linha anterior é preservada aqui como registro do aviso que existia no checkout; sua autoria e titularidade não foram individualmente verificadas. Ela não altera nem acrescenta termos ao arquivo `LICENSE`.

## Escopo da licença do projeto

A licença MIT na raiz aplica-se ao código original do TP CRM conforme os termos de `LICENSE`. Dependências, ícones, fontes e outros materiais de terceiros permanecem sujeitos às respectivas licenças, direitos autorais e avisos.
