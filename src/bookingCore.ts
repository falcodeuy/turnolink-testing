import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { apps } from './apps';
import { env } from './env';
import { requireActiveWorkerCompany } from './workerCompany';

export type PublicBookingInput = {
  clientName: string;
  phone: string;
  email?: string;
  variantName?: string;
  variantNames?: string[];
  embed?: boolean;
  employeeName?: string;
  spaceName?: string;
  promoCode?: string;
  expectVolumeDiscount?: boolean;
  expectNoVolumeDiscount?: boolean;
  expectSpaceName?: string;
  assertRoomCards?: boolean;
  expectPayableTotal?: number;
};

export type PublicBookingResult = {
  slotLabel: string;
  dayNumber: number;
};

export function e2eCompanySlug(): string {
  return (
    requireActiveWorkerCompany().slug ||
    env.e2eAllowedCompanySlug ||
    'turnolink-e2e'
  );
}

export function servicesBasePath(embed: boolean): string {
  const slug = e2eCompanySlug();
  return embed
    ? `${apps.public()}/embed/${slug}/services`
    : `${apps.public()}/${slug}/services`;
}

export async function reachAppointmentAvailability(
  page: Page,
  serviceCard?: Locator,
  input: Pick<
    PublicBookingInput,
    'employeeName' | 'spaceName' | 'assertRoomCards'
  > = {},
): Promise<void> {
  const availabilityUrl = /\/services\/availability\/?$/;
  const employeesUrl = /\/services\/employees\/?$/;
  const spacesUrl = /\/services\/spaces\/?$/;
  const afterCatalogUrl = /\/services\/(?:employees|spaces|availability)\/?$/;
  const afterEmployeesUrl = /\/services\/(?:spaces|availability)\/?$/;

  if (!afterCatalogUrl.test(new URL(page.url()).pathname)) {
    if (serviceCard) {
      await expect(
        serviceCard
          .or(
            page.getByRole('heading', {
              name: /Disponibilidad|Elegí tu sala|¿Con quién te vas a atender\?/,
            }),
          )
          .first(),
      ).toBeVisible({ timeout: 60_000 });
      if (!afterCatalogUrl.test(new URL(page.url()).pathname)) {
        if (await serviceCard.isVisible().catch(() => false)) {
          await clickUntilUrl(page, serviceCard, afterCatalogUrl);
        } else {
          await page.waitForURL(afterCatalogUrl, { timeout: 60_000 });
        }
      }
    } else {
      const next = page.getByRole('button', {
        name: 'Siguiente',
        exact: true,
      });
      await expect(next).toBeEnabled({ timeout: 60_000 });
      await clickUntilUrl(page, next, afterCatalogUrl);
    }
  }

  if (employeesUrl.test(new URL(page.url()).pathname)) {
    const employeeName = input.employeeName ?? 'E2E Owner';
    const employee = page.getByRole('button', {
      name: `Seleccionar profesional ${employeeName}`,
    });
    await clickUntilUrl(page, employee, afterEmployeesUrl);
  }

  if (input.spaceName || input.assertRoomCards) {
    await expect(page).toHaveURL(spacesUrl, { timeout: 60_000 });
  }

  if (spacesUrl.test(new URL(page.url()).pathname)) {
    if (input.assertRoomCards) {
      await expect(
        page.getByRole('heading', { name: 'Elegí tu sala' }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Cualquiera disponible', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', {
          name: 'E2E Sala foto y texto',
          exact: true,
        }),
      ).toContainText('Dos butacas y ventana al frente');
      await expect(
        page.getByRole('button', { name: 'E2E Sala solo foto', exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('button', {
          name: 'E2E Sala solo texto',
          exact: true,
        }),
      ).toContainText('Escritorio, sillas y lockers');
      await expect(
        page.getByRole('button', { name: 'E2E Sala simple', exact: true }),
      ).toBeVisible();
    }
    const spaceButton = page.getByRole('button', {
      name: input.spaceName ?? 'Cualquiera disponible',
      exact: true,
    });
    await clickUntilUrl(page, spaceButton, availabilityUrl);
  }

  await expect(page).toHaveURL(availabilityUrl, { timeout: 60_000 });
}

export async function clickUntilUrl(
  page: Page,
  control: Locator,
  expectedPath: RegExp,
): Promise<void> {
  const hydrationRoot = control.locator(
    'xpath=ancestor::*[@data-hydrated][1]',
  );
  if ((await hydrationRoot.count()) > 0) {
    await expect(hydrationRoot).toHaveAttribute('data-hydrated', 'true', {
      timeout: 60_000,
    });
  }
  await expect(control).toBeVisible({ timeout: 60_000 });
  await expect(control).toBeEnabled({ timeout: 60_000 });
  await Promise.all([
    page.waitForURL(expectedPath, { timeout: 60_000 }),
    control.click(),
  ]);
}

export async function clickPublicServiceIfCatalogVisible(
  page: Page,
  cardName = 'Servicio: 30 min',
): Promise<void> {
  const card = page.getByRole('button', { name: cardName, exact: true });
  const funnelHeading = page.getByRole('heading', {
    name: /Disponibilidad|Elegí tu sala|¿Con quién te vas a atender\?/,
  });
  await expect(
    card
      .or(funnelHeading)
      .or(page.getByRole('alert').filter({ hasText: /No hay profesionales/ }))
      .first(),
  ).toBeVisible({ timeout: 60_000 });
  if (await card.isVisible()) {
    await card.click();
  }
}

/** Search then click — survives a worker catalog polluted by create journeys. */
export async function selectPublicCatalogCard(
  page: Page,
  cardName: string,
  expectedPath: RegExp,
  searchQuery: string,
): Promise<void> {
  const search = page.getByRole('searchbox', { name: 'Buscar servicio' });
  await expect(search).toBeVisible({ timeout: 60_000 });
  await search.fill(searchQuery);
  await clickUntilUrl(
    page,
    page.getByRole('button', { name: cardName, exact: true }),
    expectedPath,
  );
}
