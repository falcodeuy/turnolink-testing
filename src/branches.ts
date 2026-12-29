import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { apps } from './apps';
import { loginProfessionalViaApi } from './professionalAuth';
import { assertNotProductionWriteContext } from './safety';
import { clickTabUntilReady } from './tabs';

export type CreateCompanyBranchOptions = {
  name: string;
  phone?: string;
  /**
   * Prefer virtual care so the form does not require Google Places address
   * (Maps autocomplete is often broken/disabled in local).
   */
  virtualCare?: boolean;
};

async function companyTabReady(
  page: Page,
  tabName: 'Sucursales' | 'Personal',
): Promise<boolean> {
  const onServicios = await page
    .locator('#search-service')
    .isVisible()
    .catch(() => false);
  if (onServicios) return false;
  if (tabName === 'Sucursales') {
    return page
      .getByText('E2E Branch', { exact: true })
      .isVisible()
      .catch(() => false);
  }
  return page
    .getByText('E2E Owner', { exact: true })
    .isVisible()
    .catch(() => false);
}

async function selectCompanyTab(
  page: Page,
  tabName: 'Sucursales' | 'Personal',
): Promise<void> {
  // "Agregar nuevo" is shared across Empresa tabs — do not use it as ready signal.
  const tab = page.getByRole('tab', { name: tabName, exact: true });
  await clickTabUntilReady(page, tab, () => companyTabReady(page, tabName));
}

async function gotoCompanySucursales(page: Page): Promise<void> {
  await page.goto(`${apps.professional()}/portal/my-company`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.getByRole('heading', { name: 'Empresa' })).toBeVisible({
    timeout: 60_000,
  });
  await selectCompanyTab(page, 'Sucursales');
  await expect(page.getByRole('button', { name: 'Agregar nuevo' })).toBeVisible(
    {
      timeout: 30_000,
    },
  );
}

/**
 * Create a company branch from Empresa → Sucursales → Agregar nuevo.
 * Defaults to Atención virtual so address (Google Places) is not required.
 */
export async function createCompanyBranchInPanel(
  page: Page,
  options: CreateCompanyBranchOptions,
): Promise<void> {
  assertNotProductionWriteContext('create a company branch');

  const phone = options.phone ?? '099222333';
  const virtualCare = options.virtualCare ?? true;

  await loginProfessionalViaApi(page);
  await gotoCompanySucursales(page);

  await page.getByRole('button', { name: 'Agregar nuevo' }).click();
  await expect(
    page.getByRole('heading', { name: 'Agregar sucursal' }),
  ).toBeVisible({ timeout: 30_000 });

  await page.locator('#name').fill(options.name);
  await page.locator('#phone').fill(phone);

  if (virtualCare) {
    await page.getByRole('checkbox', { name: 'Atención virtual' }).check();
  }

  const save = page.getByRole('button', { name: 'Guardar' });
  await expect(save).toBeEnabled({ timeout: 30_000 });
  await save.click();

  await expect(page.getByText(options.name, { exact: true })).toBeVisible({
    timeout: 60_000,
  });
}

/** Assert a branch is listed under Empresa → Sucursales. */
export async function expectBranchInCompanyPanel(
  page: Page,
  branchName: string,
): Promise<void> {
  await gotoCompanySucursales(page);
  await expect(page.getByText(branchName, { exact: true })).toBeVisible({
    timeout: 30_000,
  });
}

/**
 * Assert a newly created branch appears as an assignable option when
 * creating an employee (effect of Sucursales → Personal).
 */
export async function expectBranchSelectableForNewEmployee(
  page: Page,
  branchName: string,
): Promise<void> {
  await page.goto(`${apps.professional()}/portal/my-company`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.getByRole('heading', { name: 'Empresa' })).toBeVisible({
    timeout: 60_000,
  });

  await selectCompanyTab(page, 'Personal');
  await expect(page.getByRole('button', { name: 'Agregar nuevo' })).toBeVisible(
    {
      timeout: 30_000,
    },
  );

  await page.getByRole('button', { name: 'Agregar nuevo' }).click();
  await expect(
    page.getByRole('heading', { name: 'Detalles del personal' }),
  ).toBeVisible({ timeout: 30_000 });

  await page.getByRole('combobox').nth(1).click();
  await expect(
    page.getByRole('option', { name: branchName, exact: true }),
  ).toBeVisible({ timeout: 30_000 });
  await page
    .getByRole('listbox')
    .getByRole('button', { name: 'Cerrar' })
    .click();
  await expect(page.getByRole('listbox')).toHaveCount(0);

  await page.getByRole('button', { name: 'Cerrar' }).click();
  await expect(
    page.getByRole('heading', { name: 'Detalles del personal' }),
  ).toBeHidden({ timeout: 30_000 });
}
