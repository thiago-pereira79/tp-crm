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
    ['Administrador', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Atendimento', 'Customer Success', 'Campanhas', 'Relatórios', 'Automações']],
    ['Gestor comercial', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Relatórios']],
    ['Analista de CRM', ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Relatórios']],
    ['Consultor comercial', ['Leads', 'Contatos', 'Oportunidades', 'Pipeline', 'Atividades']],
    ['Analista de Customer Success', ['Contatos', 'Empresas', 'Customer Success', 'Atividades', 'Atendimento', 'Relatórios']],
    ['Analista de atendimento', ['Contatos', 'Atividades', 'Atendimento']],
  ] as const;
  await enterDemo(page);
  for (const [role, visible] of cases) {
    await page.getByLabel('Trocar perfil demonstrativo').selectOption(role);
    await expect(page.getByLabel('Trocar perfil demonstrativo')).toHaveValue(role);
    for (const module of ['Leads', 'Contatos', 'Empresas', 'Oportunidades', 'Pipeline', 'Atividades', 'Atendimento', 'Customer Success', 'Campanhas', 'Relatórios', 'Automações']) {
      const button = page.getByRole('button', { name: module, exact: true });
      if ((visible as readonly string[]).includes(module)) await expect(button).toBeVisible();
      else await expect(button).toHaveCount(0);
    }
  }
  await page.getByRole('button', { name: 'Sair da demonstração' }).click();
  await expect(page.getByRole('heading', { name: 'Acesse o workspace' })).toBeVisible();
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
  await page.getByRole('button', { name: 'Visão geral', exact: true }).click();
  await expect(page.locator('.metric-card').filter({ hasText: 'Receita fechada' }).getByText('R$ 12.500')).toBeVisible();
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
  await expect(ticket.getByLabel('SLA Pausado para Falha de sincronização E2E')).toBeVisible();
  await ticket.getByRole('button',{name:'Retomar SLA Falha de sincronização E2E'}).click();
  await expect(ticket.getByLabel('SLA No prazo para Falha de sincronização E2E')).toBeVisible();
  await ticket.getByLabel('Status do chamado Falha de sincronização E2E').selectOption('Resolvido');
  await expect(ticket.getByLabel('Status do chamado Falha de sincronização E2E')).toHaveValue('Resolvido');
  await expect(ticket.getByLabel('SLA Resolvido para Falha de sincronização E2E')).toBeVisible();
});

test('Customer 360 atualiza onboarding, interação, retenção, contrato e NPS com persistência',async({page})=>{
  const pageErrors:string[]=[];page.on('pageerror',error=>pageErrors.push(error.message));
  await enterDemo(page,'Analista de Customer Success',true);
  await page.getByRole('button',{name:'Customer Success',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Carteira de clientes'})).toBeVisible();
  await page.getByRole('button',{name:'Abrir Customer 360'}).first().click();
  await expect(page.getByRole('heading',{name:'Customer 360'})).toBeVisible();
  await page.getByLabel('Status do onboarding').selectOption('Concluído');
  await page.getByRole('button',{name:/Registrar interação/}).click();
  await expect(page.getByText('Interação adicionada ao histórico')).toBeVisible();
  await page.getByRole('button',{name:/Plano de retenção/}).click();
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
  await expect(page.getByText('Experiência excelente')).toBeVisible();
  await expect(page.getByText(/Plano de retenção —/)).toBeVisible();
  expect(pageErrors).toEqual([]);
});
