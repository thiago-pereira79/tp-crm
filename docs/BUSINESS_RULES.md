# Regras de negócio

## Implementadas

- IDs locais separam leads, contatos, empresas, oportunidades, atividades e chamados.
- Valores de oportunidades são inteiros em centavos; visualização converte para BRL.
- O pipeline diferencia em aberto, ganha e perdida e recalcula valor em aberto, funil e conversão a partir dos registros.
- A conversão de lead reutiliza empresa pelo nome normalizado, evita contato duplicado por e-mail e marca o lead como convertido.
- Arquivar um lead, contato ou empresa é um status local; a lista oculta registros arquivados.
- Atividade pode ficar pendente ou concluída; chamado pode estar aberto, em atendimento ou resolvido.
- A persistência usa transações IndexedDB e migra uma vez os registros legados de LocalStorage.

## Pendentes

- Transações de exclusão em cascata/soft-delete nas relações completas.
- Histórico imutável de etapas e trilha de auditoria.
- SLAs com horário útil, pausas, vencimento e escalonamento.
- Deduplicação, validação fiscal/telefônica e regras de consentimento.
- Fórmulas de scoring e health score validadas em amostra demonstrativa.
