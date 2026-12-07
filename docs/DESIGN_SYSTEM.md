# Sistema visual inicial

- Base: slate/navy, fundo cinza muito claro e superfícies brancas; roxo índigo indica ação primária e seleção.
- Tipografia: pilha de sistema (DM Sans/Manrope se já estiverem disponíveis localmente como fallback declarado; sem download externo).
- Componentes: sidebar, breadcrumb, cartões de KPI, tabela, badge de etapa, modal e toast.
- Responsividade: sidebar compacta abaixo de 760 px, cartões em duas colunas, tabelas com rolagem horizontal.
- Acessibilidade: campos com labels, ações icon-only nomeadas, foco visível e respeito à preferência de movimento reduzido.

Documentação ainda não cobre tokens completos, testes WCAG ou medições formais de contraste.

## Tipografia e semântica — auditoria UX/UI (7 dez 2026)

### Inventário do estado anterior

Auditoria estática de `src/style.css` e dos componentes TSX encontrou a família principal DM Sans com Manrope em títulos/KPIs; o root usava 13px. A folha continha 176 declarações de `font-size`: concentrações em 7–11px (73 de 9px, 46 de 8px, 29 de 10px e 16 de 11px, além de outros valores pequenos), múltiplos pesos 600/700, line-height geralmente não normalizado, e letter-spacing entre -2px e 1.2px. Títulos comuns estavam em h2 12px e h3 11px; menu 11.5px; botões 10px; tabela 8/9px; campos 11px. O título da página estava em h1 26px. A baixa escala comprimía a leitura no painel denso.

### Tokens tipográficos atuais

- Família base: `--font-family-base` (DM Sans, system fallbacks); display: `--font-family-display` (Manrope com fallback).
- Escala: `--font-size-xs` 0.857rem; `--font-size-sm` 1rem; base 1.143rem; lg 1.286rem; xl 1.429rem; 2xl 1.714rem; page title 2rem. Tokens are relative to the existing 14px UI root to preserve the app density while reaching the intended pixel sizes.
- Pesos: 400, 500, 600, 700 por tokens semânticos.
- Entrelinha: 1.25 títulos/controles; 1.5 leitura; 1.65 texto estendido.
- Valores/tabular: KPIs usam `font-variant-numeric: tabular-nums`.
- Desktop/mobile: h1 2rem / 1.857rem; entradas 0.875rem / 1rem. Tabelas permanecem scrolláveis horizontalmente pelos wrappers existentes; corpo 0.875rem, cabeçalho 0.75rem.

| Elemento | Tag semântica | Classe/token | Tamanho anterior | Tamanho final | Peso | Line-height | Comportamento mobile |
|---|---|---|---:|---:|---:|---:|---|
| Título do módulo | h1 no App Shell | `.page-heading h1`, `--font-size-page-title` | 26px | 28px desktop | 700 | 1.25 | 26px |
| Seção | h2 | `--font-size-xl` | 12px (regra base) | 20px | 600 | 1.25 | 20px |
| Subseção | h3 | `--font-size-lg` | 11px (regra base) | 18px | 600 | 1.25 | 18px |
| KPI | div de valor | `.metric-value` | 21px | 28px | 700 | 1.25 | Herda 28px |
| Parágrafo/base | p / texto | root / `--font-size-sm` | 13px root; vários 9–11px locais | 14px base | 400 | 1.5 | 14px |
| Menu | button | `.nav-link` | 11.5px | 14px | 400/600 ativo | 1.5 | 14px |
| Cabeçalho de tabela | th scope=col | `table th` | 8px | 12px | 600 herdado | 1.25 | 12px |
| Célula de tabela | td | `table td` | 9px | 14px | 400 herdado | 1.5 | Wrapper com rolagem quando necessário |
| Botão | button | `.button` | 10px | 14px | 600 | 1.25 | 14px |
| Campo | input/select/textarea | elemento nativo | 11px usual | 14px | 400 | 1.5 | 16px para evitar zoom automático no iOS |
| Caption/eyebrow | small / eyebrow | `.eyebrow` | 9px | 12px | 600 | 1.5 | 12px |

### Semântica inspecionada e pendências

- O App Shell apresenta um h1 para a página ativa; Login usa seu h1 próprio. Títulos de seção e diálogo usam h2/h3; o nome da marca na sidebar é texto forte e não título de página.
- Os cabeçalhos de coluna em tabelas TSX agora explicitam `scope="col"`. Não há imagens `<img>` locais identificadas; ícones Lucide são SVG inline e controles de ícone inspecionados usam labels/aria-label em geral.
- Dashboard/módulos usam elementos `main`, `nav`, `aside`, `header`, `section` e `article`; formulários têm labels associados por nesting ou aria-label.
- Pendência: algumas listas de contatos, navegação e notificações continuam como grupos de elementos, sem semântica ul/li. Fica registrada para revisão estrutural mais ampla; não houve redesign nem conversão em massa nesta auditoria.
- Esta escala não declara conformidade WCAG. Medições de contraste, zoom 200%, leitor de tela e todas as rotas/16 larguras ainda precisam de auditoria própria.
