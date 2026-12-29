import { test, expect } from '../../../fixtures/e2e';
import { apps } from '../../../src/apps';
import { navigateToBookingPreview } from '../../../src/booking';
import { e2eCompanySlug } from '../../../src/bookingCore';
import { prepareE2eScenarioForSlug } from '../../../src/djangoManage';
import { dismissNextjsPortalIfPresent } from '../../../src/overlays';
import { openPublicServicesMidpoint } from '../../../src/screenMidpoints';

test.describe('@screen public booking discounts', () => {
  test.afterEach(({ workerCompany }) => {
    prepareE2eScenarioForSlug('appointment', workerCompany.slug);
  });

  test('volume nudge progresses then applies for two eligible services', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    await openPublicServicesMidpoint(page);

    const first = page.getByRole('button', { name: 'Servicio: 30 min' });
    const second = page.getByRole('button', { name: 'Servicio: Vol extra' });
    await expect(first).toBeVisible({ timeout: 60_000 });
    await first.click();

    await expect(
      page.getByText(/E2E volumen: llevás 1, sumá 1 más para 10%/i),
    ).toBeVisible();

    await second.click();
    await expect(
      page.getByText(/E2E volumen aplicado: 10% por 2 servicios/i),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/services\/?$/);
  });

  test('excluded service does not count toward the volume nudge', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    await openPublicServicesMidpoint(page);

    const excluded = page.getByRole('button', {
      name: 'Servicio: Promo excluida',
    });
    const eligible = page.getByRole('button', { name: 'Servicio: 30 min' });
    await expect(excluded).toBeVisible({ timeout: 60_000 });
    await excluded.click();

    await expect(page.getByText(/E2E volumen/i)).toHaveCount(0);

    await eligible.click();
    await expect(
      page.getByText(/E2E volumen: llevás 1, sumá 1 más para 10%/i),
    ).toBeVisible();
    await expect(
      page.getByText(/E2E volumen aplicado/i),
    ).toHaveCount(0);
  });

  test('preview shows volume breakdown and accepts a promo code', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);

    await navigateToBookingPreview(page, {
      variantNames: ['30 min', 'Vol extra'],
    });

    await expect(
      page.getByText(/descuento por varios servicios/i),
    ).toBeVisible({ timeout: 30_000 });

    const codeInput = page.getByPlaceholder('Ingresalo aquí');
    await expect(codeInput).toBeVisible();
    await codeInput.fill('E2ESAVE10');
    await page.getByRole('button', { name: 'Aplicar', exact: true }).click();

    await expect(
      page.getByText(/Descuento aplicado:\s*E2ESAVE10/i),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Descuento \(E2ESAVE10\)/i)).toBeVisible();
  });

  test('landing discount query applies the promo code', async ({
    recordedPage: page,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    await page.goto(
      `${apps.public()}/${e2eCompanySlug()}/services?discount=E2ESAVE10`,
      { waitUntil: 'domcontentloaded' },
    );
    await dismissNextjsPortalIfPresent(page);

    await expect(
      page.getByText(/El código E2ESAVE10 ha sido aplicado/i),
    ).toBeVisible({ timeout: 30_000 });
  });
});
