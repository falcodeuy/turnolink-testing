import { test, expect } from '../../fixtures/e2e';
import type { Page } from '@playwright/test';
import { apps } from '../../src/apps';
import { e2eCompanySlug } from '../../src/booking';
import { prepareE2eScenarioForSlug } from '../../src/djangoManage';

async function expectCatalog(
  page: Page,
  slug: string,
  embed = false,
): Promise<void> {
  const prefix = embed ? `/embed/${slug}` : `/${slug}`;
  await expect(page).toHaveURL(new RegExp(`${prefix}/services/?$`));
  await expect(
    page.getByRole('searchbox', { name: 'Buscar servicio' }),
  ).toBeVisible({ timeout: 60_000 });
}

test.describe('@screen public redirects', () => {
  test('public roots and legacy classes redirect to their catalogs', async ({
    recordedPage: page,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('package', workerCompany.slug);
    const slug = e2eCompanySlug();

    await page.goto(`${apps.public()}/${slug}`);
    await expectCatalog(page, slug);

    await page.goto(`${apps.public()}/embed/${slug}`);
    await expectCatalog(page, slug, true);

    await page.goto(`${apps.public()}/${slug}/classes`);
    await expectCatalog(page, slug);
    await expect(page.getByRole('tab', { name: 'Servicios' })).toBeVisible();
  });

  test('deep booking screens without selected state return to services', async ({
    recordedPage: page,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('package', workerCompany.slug);
    const slug = e2eCompanySlug();
    const guardedPaths = [
      'services/availability',
      'services/class-availability',
      'services/membership',
      'services/preview',
      'services/employees',
      'services/spaces',
      'services/class-employees',
      'services/membership-employees',
    ];

    for (const path of guardedPaths) {
      await page.goto(`${apps.public()}/${slug}/${path}`);
      await expectCatalog(page, slug);
      await expect(page.getByRole('tab', { name: 'Servicios' })).toBeVisible();
    }
  });
});
