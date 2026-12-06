import { expect, test } from '@playwright/test';

test('fluxo de persistência e navegação direta de atividade',async({page})=>{
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/');
 await page.getByLabel('Explorar como').selectOption('Administrador');
 await page.getByLabel('Manter nesta sessão').check();
 await page.getByRole('button',{name:'Explorar demonstração'}).click();
 await page.getByRole('button',{name:'Atividades',exact:true}).click();
 await page.getByRole('button',{name:'Nova atividade'}).click();
 await page.getByLabel('Descrição').fill('Registro direto cross-browser');
 await page.getByLabel('Data').fill('2026-12-20');
 await page.getByLabel('Responsável').fill('Mariana Costa');
 await page.getByRole('button',{name:'Criar',exact:true}).click();
 await expect(page.getByRole('row',{name:/Registro direto cross-browser/})).toBeVisible();
 await page.reload();
 await page.keyboard.press('Control+k');
 const search=page.getByRole('textbox',{name:'Buscar em todos os módulos'});
 await search.fill('Registro direto cross-browser');
 await page.getByRole('option',{name:/Registro direto cross-browser/}).click();
 await expect(page.locator('[data-search-target="true"]')).toHaveCount(1);
 expect(errors).toEqual([]);
});
