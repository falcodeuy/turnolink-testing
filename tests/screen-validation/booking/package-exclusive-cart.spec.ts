import { test, expect } from '../../../fixtures/e2e';
import { prepareE2eScenarioForSlug } from '../../../src/djangoManage';
import { openPublicServicesMidpoint } from '../../../src/screenMidpoints';

test.describe('@screen public package exclusive cart', () => {
  test('replacing regulars with a package stays on services and shows notice', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('package', workerCompany.slug);
    await openPublicServicesMidpoint(page);

    const regular = page.getByRole('button', { name: 'Servicio: 30 min' });
    const pack = page.getByRole('button', { name: 'Paquete: 2 sesiones' });
    await expect(regular).toBeVisible({ timeout: 60_000 });
    await regular.click();
    await expect(regular).toHaveAttribute('aria-pressed', 'true');

    await pack.click();

    await expect(
      page.getByText(/El paquete "2 sesiones" se reserva solo/i),
    ).toBeVisible();
    await expect(
      page.getByText(/Lo dejamos como única selección/i),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/services\/?$/);
    await expect(pack).toHaveAttribute('aria-pressed', 'true');
    await expect(regular).toHaveAttribute('aria-pressed', 'false');
  });

  test('blocks adding a regular while a package is selected after going back', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('package', workerCompany.slug);
    await openPublicServicesMidpoint(page);

    const regular = page.getByRole('button', { name: 'Servicio: 30 min' });
    const pack = page.getByRole('button', { name: 'Paquete: 2 sesiones' });
    await expect(pack).toBeVisible({ timeout: 60_000 });
    await pack.click();

    await expect(page).toHaveURL(/\/services\/availability\/?$/, {
      timeout: 60_000,
    });
    await page.getByRole('button', { name: 'Atrás', exact: true }).click();
    await expect(page).toHaveURL(/\/services\/?$/, { timeout: 60_000 });
    await expect(pack).toHaveAttribute('aria-pressed', 'true');

    await regular.click();

    await expect(
      page.getByText(/El paquete "2 sesiones" se reserva solo/i),
    ).toBeVisible();
    await expect(
      page.getByText(/Sacalo si querés sumar otro servicio/i),
    ).toBeVisible();
    await expect(pack).toHaveAttribute('aria-pressed', 'true');
    await expect(regular).toHaveAttribute('aria-pressed', 'false');
  });
});
