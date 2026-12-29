import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { apps } from './apps';
import { dismissNextjsPortalIfPresent } from './overlays';
import { loginProfessionalViaApi } from './professionalAuth';
import { assertNotProductionWriteContext } from './safety';

export async function openDiscountsPanel(page: Page): Promise<void> {
  await loginProfessionalViaApi(page);
  await page.goto(`${apps.professional()}/portal/discounts`, {
    waitUntil: 'domcontentloaded',
  });
  await dismissNextjsPortalIfPresent(page);
  await expect(
    page.getByRole('heading', {
      name: /códigos de descuento|descuento por varios servicios/i,
    }),
  ).toBeVisible({ timeout: 60_000 });
}

export async function expectPromoCodeInPanel(
  page: Page,
  code: string,
): Promise<void> {
  await openDiscountsPanel(page);
  await page.getByRole('tab', { name: 'Códigos', exact: true }).click();
  await expect(page.getByText(code, { exact: true })).toBeVisible({
    timeout: 30_000,
  });
}

export async function setVolumeDiscountActiveInPanel(
  page: Page,
  active: boolean,
): Promise<void> {
  assertNotProductionWriteContext('update volume discount');
  await openDiscountsPanel(page);
  await page
    .getByRole('tab', { name: 'Por varios servicios', exact: true })
    .click();
  const toggle = page.getByRole('checkbox', { name: 'Descuento activo' });
  await expect(toggle).toBeVisible({ timeout: 30_000 });
  if ((await toggle.isChecked()) !== active) {
    await toggle.click();
  }
  await expect(toggle).toBeChecked({ checked: active });
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(
    page.getByText(/descuento por varios servicios actualizado/i),
  ).toBeVisible({ timeout: 30_000 });
}
