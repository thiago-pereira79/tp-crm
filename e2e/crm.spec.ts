import { expect, test } from '@playwright/test';

async function enterDemo(page: import('@playwright/test').Page, role = 'Administrador', remember = false) {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Acesse o workspace' })).toBeVisible();
  await page.getByLabel('Explorar como').selectOption(role);
  if (remember) await page.getByLabel('Manter nesta sessão').check();
  await page.getByRole('button', { name: 'Explorar demonstração' }).click();
  await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();
}

test('os seis perfis exibem os menus definidos na matriz', async ({ page }) => {
  const cases = [
    ['Administrador', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Atendimento', 'Customer Success', 'Campanhas', 'Inteligência', 'Insights', 'Relatórios', 'Automações', 'Auditoria', 'Notificações', 'Qualidade de dados']],
    ['Gestor comercial', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Campanhas', 'Inteligência', 'Insights', 'Relatórios', 'Notificações']],
    ['Analista de CRM', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Campanhas', 'Inteligência', 'Insights', 'Relatórios', 'Auditoria', 'Notificações', 'Qualidade de dados']],
    ['Consultor comercial', ['Leads', 'Contatos', 'Oportunidades', 'Pipeline', 'Atividades', 'Notificações']],
    ['Analista de Customer Success', ['Contatos', 'Empresas', 'Customer Success', 'Atividades', 'Atendimento', 'Inteligência', 'Insights', 'Relatórios', 'Notificações']],
    ['Analista de atendimento', ['Contatos', 'Atividades', 'Atendimento', 'Notificações']],
  ] as const;
  const auditProfiles = new Set(['Administrador','Analista de CRM']);
  await enterDemo(page);
  for (const [role, visible] of cases) {
    await page.getByLabel('Trocar perfil demonstrativo').selectOption(role);
    await expect(page.getByLabel('Trocar perfil demonstrativo')).toHaveValue(role);
    for (const module of ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Atendimento', 'Customer Success', 'Campanhas', 'Inteligência', 'Insights', 'Relatórios', 'Automações', 'Auditoria', 'Notificações','Qualidade de dados']) {
      const button = page.locator('nav').getByRole('button', { name: module, exact: true });
      if ((visible as readonly string[]).includes(module)) await expect(button).toBeVisible();
      else await expect(button).toHaveCount(0);
    }
    const auditLink=page.locator('nav').getByRole('button',{name:'Auditoria',exact:true});
    if(auditProfiles.has(role)){
      await auditLink.click();
      await expect(page.getByText('eventos de auditoria local')).toBeVisible();
    }else{
      await expect(auditLink).toHaveCount(0);
    }
  }
  await page.getByRole('button', { name: 'Sair da demonstração' }).click();
  await expect(page.getByRole('heading', { name: 'Acesse o workspace' })).toBeVisible();
});

test('preferências persistem e backup local pode ser validado e restaurado',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:/Configurações/}).click();
 await expect(page.getByRole('heading',{name:'Backup e restauração local'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Funil de vendas'})).toHaveCount(0);
 await page.getByLabel('Tema').selectOption('dark');
 await expect(page.locator('.app-shell')).toHaveAttribute('data-theme','dark');
 await page.getByLabel('Idioma').selectOption('en');
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Exportar backup'}).click();
 const path=await (await download).path();
 expect(path).toBeTruthy();
 await page.getByLabel('Selecionar arquivo de backup').setInputFiles(path!);
 await expect(page.getByRole('button',{name:'Confirmar restauração'})).toBeVisible();
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Confirmar restauração'}).click();
 await expect(page.getByText('Backup restaurado com sucesso.')).toBeVisible();
 await page.reload();
 await expect(page.locator('.app-shell')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.getByRole('button',{name:'Auditoria',exact:true}).click();
 const backupRow=page.getByRole('row').filter({has:page.getByRole('cell',{name:'backup.restored'})});
 await expect(backupRow).toBeVisible();
 await expect(backupRow).toContainText('Mariana Costa');
 await backupRow.getByRole('button',{name:'Detalhes'}).click();
 await expect(page.locator('.governance-detail pre')).toContainText('"perfil": "Administrador"');
});

test('restauração demonstrativa pede confirmação e repõe somente o conjunto fictício TP CRM',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await page.getByRole('button',{name:'Novo registro'}).click();
 await page.getByLabel('Nome').fill('Registro a substituir');
 await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Empresa visitante');
 await page.getByLabel('E-mail').fill('visitante@reset.example');
 await page.getByLabel('Origem').fill('Manual');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByRole('button',{name:'Salvar'}).click();
 await expect(page.getByRole('row',{name:/Registro a substituir/})).toBeVisible();
 await page.locator('.sidebar-bottom .nav-link').filter({hasText:'Configurações'}).click();
 page.once('dialog',dialog=>dialog.accept());
 const reload=page.waitForNavigation();
 await page.getByRole('button',{name:'Restaurar dados da demonstração'}).click();
 await expect(page.getByText('Demonstração original restaurada.')).toBeVisible();
 await reload;
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await expect(page.getByRole('row',{name:/Bruno Martins/})).toBeVisible();
 await expect(page.getByRole('row',{name:/Registro a substituir/})).toHaveCount(0);
 await page.getByRole('button',{name:'Auditoria',exact:true}).click();
 const resetRow=page.getByRole('row').filter({has:page.getByRole('cell',{name:'demo.reset'})});
 await expect(resetRow).toBeVisible();
 await page.getByLabel('Filtrar perfil').selectOption('Administrador');
 await expect(resetRow).toHaveCount(1);
 await resetRow.getByRole('button',{name:'Detalhes'}).click();
 await expect(page.locator('.governance-detail pre')).toContainText('"perfil": "Administrador"');
});

test('cancelar reset não altera a base nem cria auditoria',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await page.getByRole('button',{name:'Novo registro'}).click();
 await page.getByLabel('Nome').fill('Persistir após cancelar');
 await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Empresa local');
 await page.getByLabel('E-mail').fill('cancelar-reset@e2e.example');
 await page.getByLabel('Origem').fill('Manual');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByRole('button',{name:'Salvar'}).click();
 await page.locator('.sidebar-bottom .nav-link').filter({hasText:'Configurações'}).click();
 page.once('dialog',dialog=>dialog.dismiss());
 await page.getByRole('button',{name:'Restaurar dados da demonstração'}).click();
 await expect(page.getByText(/A demonstração não foi restaurada/)).toHaveCount(0);
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await expect(page.getByRole('row',{name:/Persistir após cancelar/})).toBeVisible();
 await page.getByRole('button',{name:'Auditoria',exact:true}).click();
 await page.getByLabel('Filtrar ação').selectOption({label:'Todas'});
 await page.getByLabel('Pesquisar auditoria').fill('demo.reset');
 await expect(page.getByText('Nenhum registro de auditoria corresponde aos filtros.')).toBeVisible();
});

test('demonstração guiada percorre módulos reais e pode avançar, voltar, sair e reiniciar',async({page})=>{
 await enterDemo(page,'Analista de CRM',true);
 await page.getByRole('button',{name:'Demonstração guiada',exact:true}).click();
 await expect(page.getByText('Um CRM B2B local-first para demonstrar fluxos integrados')).toBeVisible();
 await expect(page.locator('.demo-journey')).toHaveCount(6);
 await page.getByRole('button',{name:'Iniciar jornada'}).first().click();
 const tour=page.getByRole('region',{name:/Jornada guiada: Gestão comercial/});
 await expect(page.locator('.page-heading h1')).toContainText('Leads');
 await expect(tour.getByText('etapa 1 de 3')).toBeVisible();
 await tour.getByRole('button',{name:'Avançar'}).click();
 await expect(page.locator('.page-heading h1')).toContainText('Pipeline');
 await tour.getByRole('button',{name:'Voltar'}).click();
 await expect(page.locator('.page-heading h1')).toContainText('Leads');
 await tour.getByRole('button',{name:'Reiniciar'}).click();
 await expect(tour.getByText('etapa 1 de 3')).toBeVisible();
 await tour.getByRole('button',{name:'Sair da demonstração guiada'}).click();
 await expect(page.getByRole('region',{name:/Jornada guiada/})).toHaveCount(0);
});

test('busca global navega por teclado, ignora acentos e respeita perfis',async({page})=>{
 await enterDemo(page,'Analista de CRM',true);
 await page.keyboard.press('Control+k');
 const input=page.getByRole('textbox',{name:'Buscar em todos os módulos'});
 await expect(input).toBeFocused();
 await input.fill('solucoes');
 await expect(page.getByRole('option',{name:/Vertex Soluções/}).first()).toBeVisible();
 await page.getByRole('option',{name:/Vertex Soluções/}).first().click();
 await expect(page.getByRole('heading',{name:'Editar registro · Contatos'})).toBeVisible();
 await page.keyboard.press('Control+k');
 await page.getByRole('textbox',{name:'Buscar em todos os módulos'}).fill('Contrato');
 await expect(page.getByText('Nenhum registro encontrado.')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog',{name:'Busca global'})).toHaveCount(0);
});

test('relatórios e insights usam registros e exportam indicadores filtrados',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Relatórios',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Relatórios e BI'})).toBeVisible();
 await page.getByLabel('Domínio do relatório').selectOption('Aquisição');
 await expect(page.getByRole('columnheader',{name:'FONTE / CRITÉRIO'})).toBeVisible();
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Exportar CSV'}).click();
 expect((await download).suggestedFilename()).toContain('.csv');
 await page.getByRole('button',{name:'Insights',exact:true}).click();
 await expect(page.getByText('insights baseados nos dados locais')).toBeVisible();
});

test('campanha materializa público de segmento sem alterar atribuição de aquisição',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Inteligência',exact:true}).click();
 await page.getByLabel('Nome do segmento').fill('Público dinâmico E2E');
 await page.getByLabel('Valor da condição 1').fill('0');
 await page.getByRole('button',{name:'Salvar segmento'}).click();
 await page.getByRole('button',{name:'Campanhas',exact:true}).click();
 await page.getByRole('button',{name:'Nova campanha'}).click();
 await page.getByLabel('Nome').fill('Campanha com segmento E2E');
 await page.getByLabel('Orçamento planejado (R$)').fill('500');
 await page.getByLabel('Início').fill('2026-12-01');
 await page.getByLabel('Fim').fill('2026-12-31');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByLabel('Segmento de público da campanha').selectOption({index:1});
 await expect(page.getByText(/Elegíveis agora: 3/)).toBeVisible();
 await page.getByRole('button',{name:'Criar campanha'}).click();
 const row=page.getByRole('row',{name:/Campanha com segmento E2E/});
 await expect(row).toContainText('elegíveis 3 · participantes 3');
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await page.getByRole('button',{name:'Novo registro'}).click();
 await page.getByLabel('Nome').fill('Novo membro E2E');
 await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Membro Novo');
 await page.getByRole('textbox',{name:'E-mail'}).fill('membro@e2e.example');
 await page.getByLabel('Origem').fill('Busca orgânica');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByRole('button',{name:'Salvar'}).click();
 await page.getByRole('button',{name:'Campanhas',exact:true}).click();
 await expect(row).toContainText('elegíveis 4 · participantes 3');
 page.on('dialog',dialog=>dialog.accept());
 await row.getByRole('button',{name:'Atualizar público Campanha com segmento E2E'}).click();
 await expect(row).toContainText('elegíveis 4 · participantes 4');
 expect(await row.locator('td').nth(3).textContent()).toBe('0');
 await page.getByRole('button',{name:'Auditoria',exact:true}).click();
 await expect(page.getByRole('cell',{name:'campaign.audience-refreshed'})).toBeVisible();
});

test('converte lead em contato ligado à empresa e mantém dados após recarga', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await enterDemo(page, 'Analista de CRM', true);
  await page.getByRole('button', { name: 'Leads', exact: true }).click();
  await page.getByRole('button', { name: 'Novo registro' }).click();
  await page.getByLabel('Nome').fill('Aline E2E');
  await page.getByRole('textbox', { name: 'Empresa', exact: true }).fill('Órbita Testes');
  await page.getByLabel('E-mail').fill('aline@orbita.example');
  await page.getByLabel('Origem').fill('Teste automatizado');
  await page.getByLabel('Responsável').fill('Camila Nunes');
  await page.getByLabel('Etapa').selectOption('Qualificado');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await page.getByRole('row', { name: /Aline E2E/ }).getByRole('button', { name: 'Converter lead Aline E2E' }).click();
  await expect(page.getByRole('row', { name: /Aline E2E.*Órbita Testes.*Convertido/ })).toBeVisible();
  await page.getByRole('button', { name: 'Contatos', exact: true }).click();
  await expect(page.getByRole('row', { name: /Aline E2E.*Órbita Testes.*aline@orbita\.example/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();
  await page.getByRole('button', { name: 'Contatos', exact: true }).click();
  await expect(page.getByRole('row', { name: /Aline E2E.*Órbita Testes.*aline@orbita\.example/ })).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  const conversion=page.getByRole('row').filter({hasText:'lead.converted'});
  await expect(conversion).toContainText('Camila Nunes');
  await conversion.getByRole('button',{name:'Detalhes'}).click();
  const auditDetail=page.locator('.governance-detail');
  await expect(auditDetail).toContainText('Qualificado');
  await expect(auditDetail).toContainText('Convertido');
  await expect(auditDetail.locator('pre')).toContainText('"usuarioDemoId": "camila-nunes"');
  await expect(auditDetail.locator('pre')).toContainText('"perfil": "Analista de CRM"');
  expect(pageErrors).toEqual([]);
});

test('cria oportunidade, move no pipeline e atualiza receita do dashboard', async ({ page }) => {
  await enterDemo(page);
  await page.getByRole('button', { name: 'Nova oportunidade' }).click();
  await page.getByRole('textbox', { name: 'Empresa', exact: true }).fill('E2E Tecnologia');
  await page.getByLabel('Responsável').fill('Rafael Lima');
  await page.getByLabel('Valor estimado (R$)').fill('12500');
  await page.getByRole('button', { name: 'Criar oportunidade' }).click();
  await page.getByRole('button', { name: 'Pipeline', exact: true }).click();
  await page.getByLabel('Mover E2E Tecnologia').selectOption('Ganha');
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  const wonAudit=page.getByRole('row').filter({hasText:'opportunity.won'});
  await expect(wonAudit).toContainText('Mariana Costa');
  await wonAudit.getByRole('button',{name:'Detalhes'}).click();
  await expect(page.locator('.governance-detail')).toContainText('Prospecção');
  await expect(page.locator('.governance-detail')).toContainText('Ganha');
  await page.getByRole('button',{name:'Fechar'}).click();
  await page.getByRole('button', { name: 'Visão geral', exact: true }).click();
  await expect(page.locator('.metric-card').filter({ hasText: 'Receita fechada' }).getByText('R$ 12.500')).toBeVisible();
});

test('exige motivo ao perder oportunidade e registra motivo no drill-down e auditoria',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Nova oportunidade'}).click();
 await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Perda E2E');
 await page.getByLabel('Responsável').fill('Rafael Lima');
 await page.getByLabel('Valor estimado (R$)').fill('5000');
 await page.getByRole('button',{name:'Criar oportunidade'}).click();
 await page.getByRole('button',{name:'Pipeline',exact:true}).click();
 await page.getByLabel('Responsável Perda E2E').selectOption('Camila Nunes');
 await expect(page.locator('[data-deal-id]').filter({hasText:'Perda E2E'})).toContainText('Camila Nunes');
 await page.getByLabel('Mover Perda E2E').selectOption('Perdida');
 await expect(page.getByRole('heading',{name:'Registrar motivo da perda'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Confirmar perda'})).toBeDisabled();
 await page.getByLabel('Motivo').selectOption('Outros');
 await expect(page.getByLabel('Descrição complementar')).toBeVisible();
 await page.getByLabel('Descrição complementar').fill('Sem integração necessária para o cliente.');
 await page.getByRole('button',{name:'Confirmar perda'}).click();
 await expect(page.getByText('Negócio movido para Perdida')).toBeVisible();
 await page.getByRole('button',{name:'Relatórios',exact:true}).click();
 await page.getByLabel('Domínio do relatório').selectOption('Vendas');
 const lossRow=page.getByRole('row').filter({hasText:'Perdida — Outros'});
 await expect(lossRow).toContainText('1');
 await lossRow.getByRole('button',{name:'Detalhar Perdida — Outros'}).click();
 await expect(page.getByText('Sem motivo armazenado')).toHaveCount(0);
 await expect(page.getByText(/Perdida · Outros/)).toBeVisible();
 await page.getByRole('button',{name:'Fechar',exact:true}).click();
 await page.getByRole('button',{name:'Pipeline',exact:true}).click();
 await page.getByLabel('Mover Perda E2E').selectOption('Negociação');
 await expect(page.locator('[data-deal-id]').filter({hasText:'Perda E2E'})).toBeVisible();
 await page.getByRole('button',{name:'Auditoria',exact:true}).click();
 const lossAudit=page.getByRole('row').filter({hasText:'opportunity.lost'}).first();
 await expect(lossAudit).toContainText('Mariana Costa');
 await lossAudit.getByRole('button',{name:'Detalhes'}).click();
 await expect(page.locator('.governance-detail pre')).toContainText('Outros');
 await expect(page.locator('.governance-detail pre')).toContainText('Sem integração necessária para o cliente.');
});

test('cria e resolve chamado demonstrativo', async ({ page }) => {
  await enterDemo(page);
  await page.getByRole('button', { name: 'Atendimento', exact: true }).click();
  await page.getByRole('button', { name: 'Novo chamado' }).click();
  await page.getByLabel('Assunto').fill('Falha de sincronização E2E');
  await page.getByLabel('Cliente fictício').fill('Exemplo QA');
  await page.getByLabel('Prioridade').selectOption('Alta');
  await page.getByLabel('Responsável').fill('Pedro Alves');
  await page.getByRole('button', { name: 'Criar', exact: true }).click();
  const ticket = page.getByRole('row', { name: /Falha de sincronização E2E/ });
  await expect(ticket).toBeVisible();
  await expect(ticket.getByLabel('SLA No prazo para Falha de sincronização E2E')).toBeVisible();
  await ticket.getByRole('button',{name:'Pausar SLA Falha de sincronização E2E'}).click();
  await page.locator('nav').getByRole('button',{name:'Notificações',exact:true}).click();
  await expect(page.getByText('SLA pausado: Falha de sincronização E2E')).toBeVisible();
  await page.getByRole('button',{name:'Atendimento',exact:true}).click();
  await expect(ticket.getByLabel('SLA Pausado para Falha de sincronização E2E')).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'ticket.sla-paused'})).toBeVisible();
  await page.getByRole('button',{name:'Atendimento',exact:true}).click();
  await ticket.getByRole('button',{name:'Retomar SLA Falha de sincronização E2E'}).click();
  await expect(ticket.getByLabel('SLA No prazo para Falha de sincronização E2E')).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'ticket.sla-resumed'})).toBeVisible();
  await page.getByRole('button',{name:'Atendimento',exact:true}).click();
  await ticket.getByLabel('Status do chamado Falha de sincronização E2E').selectOption('Em atendimento');
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'ticket.first-response'})).toBeVisible();
  await page.getByRole('button',{name:'Atendimento',exact:true}).click();
  await ticket.getByLabel('Status do chamado Falha de sincronização E2E').selectOption('Resolvido');
  await expect(ticket.getByLabel('Status do chamado Falha de sincronização E2E')).toHaveValue('Resolvido');
  await expect(ticket.getByLabel('SLA Resolvido para Falha de sincronização E2E')).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'ticket.resolved'})).toBeVisible();
});

test('Customer 360 atualiza onboarding, interação, retenção, contrato e NPS com persistência',async({page})=>{
  const pageErrors:string[]=[];page.on('pageerror',error=>pageErrors.push(error.message));
  await enterDemo(page,'Administrador',true);
  await page.getByRole('button',{name:'Customer Success',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Carteira de clientes'})).toBeVisible();
  await page.getByRole('button',{name:'Abrir Customer 360'}).first().click();
  await expect(page.getByRole('heading',{name:'Customer 360'})).toBeVisible();
  await page.getByLabel('Status do onboarding').selectOption('Concluído');
  await page.getByRole('button',{name:/Registrar interação/}).click();
  await expect(page.getByText('Interação adicionada ao histórico')).toBeVisible();
  await page.getByRole('button',{name:/Plano de retenção/}).click();
  await page.getByRole('button',{name:/\+ Pedido/}).click();
  await page.getByLabel('Número demonstrativo').fill('TP-AUDIT-01');
  await page.getByLabel('Valor do pedido (R$)').fill('275');
  await page.getByLabel('Data do pedido').fill('2026-12-06');
  await page.getByRole('button',{name:'Registrar',exact:true}).click();
  await page.getByRole('button',{name:/\+ Contrato/}).click();
  await page.getByLabel('Nome do contrato').fill('Contrato E2E');
  await page.getByLabel('Valor contratado (R$)').fill('3400');
  await page.getByLabel('Data de renovação').fill('2027-12-01');
  await page.getByRole('button',{name:'Registrar',exact:true}).click();
  await page.getByRole('button',{name:/\+ Pesquisa/}).click();
  await page.getByLabel('Tipo de pesquisa').selectOption('NPS');
  await page.getByLabel('Nota (0 a 10)').fill('10');
  await page.getByLabel('Comentário').fill('Experiência excelente');
  await page.getByRole('button',{name:'Registrar',exact:true}).click();
  await expect(page.getByText('NPS registrado')).toBeVisible();
  await expect(page.getByText('Experiência excelente')).toBeVisible();
  await page.reload();
  await page.getByRole('button',{name:'Customer Success',exact:true}).click();
  await page.getByRole('button',{name:'Abrir Customer 360'}).first().click();
  await expect(page.getByLabel('Status do onboarding')).toHaveValue('Concluído');
  await expect(page.getByText('Contrato E2E')).toBeVisible();
  await expect(page.getByText('TP-AUDIT-01')).toBeVisible();
  await expect(page.getByText('Experiência excelente')).toBeVisible();
  await expect(page.getByText(/Plano de retenção —/)).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'customer.onboarding-updated'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'customer.interaction-recorded'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'customer.retention-plan-created'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'contract.created'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'order.created'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'customer.survey-recorded'})).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('Campanha atribui lead score e oportunidade ganha sem duplicar receita',async({page})=>{
  await enterDemo(page,'Administrador',true);
  await page.getByRole('button',{name:'Campanhas',exact:true}).click();
  await page.getByRole('button',{name:'Nova campanha'}).click();
  await page.getByLabel('Nome').fill('Campanha E2E');
  await page.getByLabel('Canal da campanha').selectOption('Mídia paga');
  await page.getByLabel('Orçamento planejado (R$)').fill('1500');
  await page.getByLabel('Investimento realizado (R$)').fill('1000');
  await page.getByLabel('Início').fill('2026-10-01');
  await page.getByLabel('Fim').fill('2026-12-31');
  await page.getByLabel('Responsável').fill('Mariana Costa');
  await page.getByLabel('Status da campanha',{exact:true}).selectOption('Ativa');
  await page.getByRole('button',{name:'Criar campanha'}).click();
  await page.getByRole('button',{name:'Leads',exact:true}).click();
  await page.getByRole('button',{name:'Novo registro'}).click();
  await page.getByLabel('Nome').fill('Lead Campanha E2E');
  await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('E2E Analytics');
  await page.getByLabel('E-mail').fill('lead@e2e.example');
  await page.getByLabel('Origem').fill('Mídia paga');
  await page.getByLabel('Segmento').fill('Tecnologia');
  await page.getByLabel('Porte').selectOption('Grande (200+)');
  await page.getByLabel('Cargo').fill('CEO');
  await page.getByLabel('Interesse').selectOption('Alto');
  await page.getByLabel('Responsável').fill('Mariana Costa');
  await page.getByLabel('Campanha de aquisição (atribuição única)').selectOption({label:'Campanha E2E · Mídia paga'});
  await page.getByRole('button',{name:'Salvar'}).click();
  const leadRow=page.getByRole('row',{name:/Lead Campanha E2E/});
  await expect(leadRow.getByText('Quente')).toBeVisible();
  await leadRow.getByRole('button',{name:'Converter lead Lead Campanha E2E'}).click();
  await page.getByRole('button',{name:'Visão geral',exact:true}).click();
  await page.getByRole('button',{name:'Nova oportunidade'}).click();
  await page.getByLabel('Lead de origem da oportunidade').selectOption({label:'Lead Campanha E2E — E2E Analytics · Campanha E2E'});
  await page.getByLabel('Responsável').fill('Mariana Costa');
  await page.getByLabel('Valor estimado (R$)').fill('2500');
  await page.getByRole('button',{name:'Criar oportunidade'}).click();
  await page.getByRole('button',{name:'Pipeline',exact:true}).click();
  await page.getByLabel('Mover E2E Analytics').selectOption('Ganha');
  await page.getByRole('button',{name:'Campanhas',exact:true}).click();
  const campaign=page.getByRole('row',{name:/Campanha E2E/});
  await expect(campaign.locator('td').nth(3)).toHaveText('1');
  await expect(campaign.locator('td').nth(4)).toHaveText('1');
  await expect(campaign.locator('td').nth(5)).toHaveText('1');
  await expect(campaign.locator('td').nth(6)).toContainText(/2\.500/);
  await expect(campaign.locator('td').nth(7)).toContainText(/1\.000/);
  await expect(campaign.locator('td').nth(8)).toContainText(/1\.000/);
  await expect(campaign.locator('td').nth(10)).toHaveText('2.50x');
});

test('Segmentos dinâmicos, análise RFM e Curva ABC navegam ao Customer 360',async({page})=>{
  await enterDemo(page,'Analista de CRM',true);
  await page.getByRole('button',{name:'Inteligência',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Segmentação dinâmica'})).toBeVisible();
  await page.getByLabel('Nome do segmento').fill('Todos os leads E2E');
  await page.getByLabel('Valor da condição 1').fill('0');
  await page.getByRole('button',{name:'Salvar segmento'}).click();
  const resultRows=page.locator('.intel-module .core-table tbody tr');
  await expect(resultRows).toHaveCount(3);
  await page.getByRole('button',{name:'Leads',exact:true}).click();
  await page.getByRole('button',{name:'Novo registro'}).click();
  await page.getByLabel('Nome').fill('Lead Dinâmico E2E');
  await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Base Dinâmica');
  await page.getByLabel('E-mail').fill('dinamico@e2e.example');
  await page.getByLabel('Origem').fill('Teste dinâmico');
  await page.getByLabel('Responsável').fill('Camila Nunes');
  await page.getByRole('button',{name:'Salvar'}).click();
  await page.getByRole('button',{name:'Inteligência',exact:true}).click();
  await page.getByLabel('Reutilizar segmento salvo').selectOption({label:'Todos os leads E2E · Leads'});
  await expect(resultRows).toHaveCount(4);
  await page.getByRole('tab',{name:'RFM'}).click();
  await expect(page.getByRole('heading',{name:'Análise RFM'})).toBeVisible();
  await expect(page.getByRole('row',{name:/Atlas Tecnologia/})).toBeVisible();
  await page.getByRole('button',{name:/Customer 360/}).first().click();
  await expect(page.getByRole('heading',{name:'Customer 360'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Atlas Tecnologia'})).toBeVisible();
});

test('Lead criado dispara tarefa, auditoria e notificação sem duplicar ao recarregar',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await enterDemo(page,'Administrador',true);
  await page.getByRole('button',{name:'Leads',exact:true}).click();
  await page.getByRole('button',{name:'Novo registro'}).click();
  await page.getByLabel('Nome').fill('Lead Automação E2E');
  await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Nimbus Automação');
  await page.getByLabel('E-mail').fill('automation@e2e.example');
  await page.getByLabel('Origem').fill('Evento');
  await page.getByLabel('Segmento').fill('Tecnologia');
  await page.getByLabel('Porte').selectOption('Grande (200+)');
  await page.getByLabel('Cargo').fill('CEO');
  await page.getByLabel('Interesse').selectOption('Alto');
  await page.getByLabel('Responsável').fill('Mariana Costa');
  await page.getByRole('button',{name:'Salvar'}).click();
  await expect(page.getByRole('row',{name:/Lead Automação E2E/}).getByText('Quente')).toBeVisible();
  await page.getByRole('button',{name:'Atividades',exact:true}).click();
  await expect(page.getByText('Primeiro contato: Lead Automação E2E')).toBeVisible();
  await page.locator('nav').getByRole('button',{name:'Notificações',exact:true}).click();
  const priorityNotification=page.getByText('Lead prioritário: Lead Automação E2E');
  await expect(priorityNotification).toBeVisible();
  await expect(page.getByText('notificações não lidas')).toBeVisible();
  await priorityNotification.locator('xpath=ancestor::article').getByRole('button',{name:'Marcar lida'}).click();
  await expect(priorityNotification.locator('xpath=ancestor::article')).toContainText('Lida');
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'notification.read'})).toBeVisible();
  await page.reload();
  await page.locator('nav').getByRole('button',{name:'Notificações',exact:true}).click();
  await expect(page.getByText('Lead prioritário: Lead Automação E2E')).toHaveCount(1);
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'lead.created'})).toBeVisible();
  await expect(page.getByRole('cell',{name:'automation.executed'}).first()).toBeVisible();
  await page.getByRole('button',{name:'Automações',exact:true}).click();
  await expect(page.getByText('Primeiro contato',{exact:true}).first()).toBeVisible();
  const firstContactRule=page.locator('.automation-rule').filter({hasText:'Primeiro contato'}).first();
  await firstContactRule.getByRole('button',{name:'Editar'}).click();
  await page.getByRole('textbox',{name:'Nome',exact:true}).fill('Primeiro contato auditado');
  await page.getByRole('button',{name:'Salvar regra'}).click();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'automation.rule-updated'})).toBeVisible();
  expect(errors).toEqual([]);
});

test('importação CSV valida, ignora duplicado e persiste auditoria',async({page})=>{
  page.on('dialog',dialog=>dialog.accept());
  await enterDemo(page,'Administrador',true);
  await page.getByRole('button',{name:'Qualidade de dados',exact:true}).click();
  await page.getByRole('tab',{name:'Importação'}).click();
  await page.getByLabel('Arquivo CSV').setInputFiles({name:'leads.csv',mimeType:'text/csv',buffer:Buffer.from('Nome,Empresa,E-mail,Origem,Responsável\nLead CSV E2E,Empresa CSV,csv@e2e.example,Site,Mariana Costa\nLead CSV duplicado,Empresa CSV,csv@e2e.example,Site,Mariana Costa','utf8')});
  await expect(page.getByText('Duplicados',{exact:false}).last()).toBeVisible();
  await expect(page.getByText('Prontos',{exact:false}).last()).toContainText('1');
  await page.getByRole('button',{name:'Confirmar importação'}).click();
  await expect(page.getByText(/2 processados · 1 importados · 1 ignorados · 0 rejeitados/)).toBeVisible();
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'csv.imported'})).toBeVisible();
  await page.getByRole('button',{name:'Leads',exact:true}).click();
  await expect(page.getByRole('row',{name:/Lead CSV E2E/})).toBeVisible();
});

test('mesclagem confirmada preserva registro principal e gera trilha',async({page})=>{
  page.on('dialog',dialog=>dialog.accept());
  await enterDemo(page,'Administrador',true);
  await page.getByRole('button',{name:'Empresas',exact:true}).click();
  for(const company of ['Café Central','Cafe Central']){
    await page.getByRole('button',{name:'Novo registro'}).click();
    await page.getByLabel('Empresa',{exact:true}).fill(company);
    await page.getByLabel('Segmento').fill('Serviços');
    await page.getByLabel('Responsável').fill('Mariana Costa');
    await page.getByRole('button',{name:'Salvar'}).click();
  }
  await page.getByRole('button',{name:'Qualidade de dados',exact:true}).click();
  await page.getByRole('tab',{name:'Mesclagem'}).click();
  await expect(page.getByText('Confirmada',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Comparar'}).first().click();
  await expect(page.getByRole('heading',{name:'Comparar e mesclar'})).toBeVisible();
  await page.getByRole('button',{name:'Confirmar mesclagem'}).click();
  await expect(page.getByText('Registros mesclados e auditados')).toBeVisible();
  await page.getByRole('button',{name:'Empresas',exact:true}).click();
  await expect(page.getByRole('row',{name:/Central/})).toHaveCount(1);
  await page.getByRole('button',{name:'Auditoria',exact:true}).click();
  await expect(page.getByRole('cell',{name:'records.merged'})).toBeVisible();
});

test('SLA comercial configurável persiste política e é usada em chamados novos',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Atendimento',exact:true}).click();
 await page.getByRole('button',{name:'Configurar SLA'}).click();
 await page.getByLabel('Modalidade').selectOption('business');
 await page.getByLabel('Fuso horário IANA').fill('America/Sao_Paulo');
 await page.getByLabel('Feriados (um YYYY-MM-DD por linha)').fill('2026-12-25');
 await page.getByRole('button',{name:'Salvar SLA'}).click();
 await expect(page.getByText(/SLA em horário comercial/)).toBeVisible();
 await page.getByRole('button',{name:'Configurar SLA'}).click();
 await expect(page.getByLabel('Modalidade')).toHaveValue('business');
 await expect(page.getByLabel('Feriados (um YYYY-MM-DD por linha)')).toHaveValue('2026-12-25');
 await page.getByRole('button',{name:'Fechar configuração de SLA'}).click();
 await page.getByRole('button',{name:'Novo chamado'}).click();
 await page.getByLabel('Assunto').fill('SLA comercial E2E');
 await page.getByLabel('Cliente fictício').fill('Empresa SLA');
 await page.getByLabel('Prioridade').selectOption('Alta');
 await page.getByLabel('Responsável').fill('Pedro Alves');
 await page.getByRole('button',{name:'Criar',exact:true}).click();
 await expect(page.getByRole('row',{name:/SLA comercial E2E/})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Atendimento',exact:true}).click();
 await expect(page.getByText(/SLA em horário comercial/)).toBeVisible();
});

test('busca global abre o registro selecionado e relatório detalha as oportunidades consideradas',async({page})=>{
 await enterDemo(page,'Administrador',true);
 await page.getByRole('button',{name:'Leads',exact:true}).click();
 await page.getByRole('button',{name:'Novo registro'}).click();
 await page.getByLabel('Nome').fill('Registro selecionado E2E');
 await page.getByRole('textbox',{name:'Empresa',exact:true}).fill('Busca direta');
 await page.getByLabel('E-mail').fill('direta@e2e.example');
 await page.getByLabel('Origem').fill('Teste');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByRole('button',{name:'Salvar'}).click();
 await page.keyboard.press('Control+k');
 await page.getByRole('textbox',{name:'Buscar em todos os módulos'}).fill('Registro selecionado E2E');
 await page.getByRole('option',{name:/Registro selecionado E2E Busca direta.*direta@e2e\.example/}).click();
 await expect(page.getByRole('heading',{name:'Editar registro · Leads'})).toBeVisible();
 await expect(page.getByLabel('Nome')).toHaveValue('Registro selecionado E2E');
 await page.getByRole('button',{name:'Cancelar'}).click();
 await page.getByRole('button',{name:'Relatórios',exact:true}).click();
 await page.getByLabel('Domínio do relatório').selectOption('Vendas');
 await page.getByLabel('Período do relatório').selectOption('all');
 await page.getByRole('button',{name:'Detalhar Proposta'}).click();
 await expect(page.getByRole('heading',{name:'Detalhamento: Proposta'})).toBeVisible();
 await expect(page.getByText('Orbe Consultoria')).toBeVisible();
});
