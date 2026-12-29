import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { apps } from './apps';
import { e2eCompanySlug } from './bookingCore';
import {
  fillControlledField,
  gotoConfiguration,
  saveCompanyPatch,
} from './companyConfigShared';
import { dismissNextjsPortalIfPresent } from './overlays';
import { loginProfessionalViaApi } from './professionalAuth';
import { assertNotProductionWriteContext } from './safety';

export type CompanyBasicData = {
  description?: string;
  website?: string;
  instagramUrl?: string;
  showEmployeeSelection?: boolean;
  showSpaceSelection?: boolean;
  primaryColor?: string;
};

async function setNamedToggle(
  page: Page,
  name: RegExp,
  enabled: boolean,
): Promise<void> {
  const toggle = page.getByRole('checkbox', { name });
  await expect(toggle).toBeVisible({ timeout: 30_000 });
  const checked = await toggle.isChecked();
  if (checked !== enabled) {
    await toggle.click();
  }
  await expect(toggle).toBeChecked({ checked: enabled });
}

export async function updateCompanyBasicDataInPanel(
  page: Page,
  data: CompanyBasicData,
): Promise<void> {
  assertNotProductionWriteContext('update company basic data');

  await loginProfessionalViaApi(page);

  const hasBasicFields =
    data.description !== undefined ||
    data.website !== undefined ||
    data.instagramUrl !== undefined;

  if (hasBasicFields) {
    await gotoConfiguration(page, 'Datos básicos');
    await expect(page.locator('#companyName')).toHaveValue(/./, {
      timeout: 60_000,
    });
    await expect(page.locator('#slug')).toHaveValue(/./, { timeout: 30_000 });

    if (data.description !== undefined) {
      await fillControlledField(page, 'description', data.description);
    }
    if (data.website !== undefined) {
      await fillControlledField(page, 'website', data.website);
    }
    if (data.instagramUrl !== undefined) {
      await fillControlledField(page, 'instagramUrl', data.instagramUrl);
    }

    const bodyIncludes = [
      data.description,
      data.website,
      data.instagramUrl,
    ].filter((value): value is string => Boolean(value));

    await saveCompanyPatch(page, bodyIncludes);

    if (data.description !== undefined) {
      await expect(page.locator('#description')).toHaveValue(data.description, {
        timeout: 30_000,
      });
    }
    if (data.website !== undefined) {
      await expect(page.locator('#website')).toHaveValue(data.website);
    }
    if (data.instagramUrl !== undefined) {
      await expect(page.locator('#instagramUrl')).toHaveValue(data.instagramUrl);
    }
  }

  if (data.primaryColor !== undefined) {
    await gotoConfiguration(page, 'Personalización');
    const colorField = page.getByRole('textbox', { name: 'Color de marca' });
    await colorField.click();
    await colorField.fill('');
    await colorField.pressSequentially(data.primaryColor, { delay: 10 });
    await expect(colorField).toHaveValue(data.primaryColor);
    await saveCompanyPatch(page, data.primaryColor ? [data.primaryColor] : []);
    await expect(colorField).toHaveValue(data.primaryColor);
  }

  if (
    data.showEmployeeSelection !== undefined ||
    data.showSpaceSelection !== undefined
  ) {
    await gotoConfiguration(page, 'Reservas Online');
    if (data.showEmployeeSelection !== undefined) {
      await setNamedToggle(
        page,
        /Selección de empleados/i,
        data.showEmployeeSelection,
      );
    }
    if (data.showSpaceSelection !== undefined) {
      await setNamedToggle(
        page,
        /Selección de sala/i,
        data.showSpaceSelection,
      );
    }
    await saveCompanyPatch(page);
    if (data.showEmployeeSelection !== undefined) {
      await expect(
        page.getByRole('checkbox', { name: /Selección de empleados/i }),
      ).toBeChecked({ checked: data.showEmployeeSelection });
    }
    if (data.showSpaceSelection !== undefined) {
      await expect(
        page.getByRole('checkbox', { name: /Selección de sala/i }),
      ).toBeChecked({ checked: data.showSpaceSelection });
    }
  }
}

export async function expectCompanyBasicDataInPanel(
  page: Page,
  data: CompanyBasicData,
): Promise<void> {
  const hasBasicFields =
    data.description !== undefined ||
    data.website !== undefined ||
    data.instagramUrl !== undefined;

  if (hasBasicFields) {
    await gotoConfiguration(page, 'Datos básicos');
    await expect(page.locator('#companyName')).toHaveValue(/./, {
      timeout: 60_000,
    });

    if (data.description !== undefined) {
      await expect(page.locator('#description')).toHaveValue(data.description, {
        timeout: 30_000,
      });
    }
    if (data.website !== undefined) {
      await expect(page.locator('#website')).toHaveValue(data.website);
    }
    if (data.instagramUrl !== undefined) {
      await expect(page.locator('#instagramUrl')).toHaveValue(data.instagramUrl);
    }
  }

  if (data.primaryColor !== undefined) {
    await gotoConfiguration(page, 'Personalización');
    await expect(
      page.getByRole('textbox', { name: 'Color de marca' }),
    ).toHaveValue(data.primaryColor);
  }

  if (
    data.showEmployeeSelection !== undefined ||
    data.showSpaceSelection !== undefined
  ) {
    await gotoConfiguration(page, 'Reservas Online');
    if (data.showEmployeeSelection !== undefined) {
      await expect(
        page.getByRole('checkbox', { name: /Selección de empleados/i }),
      ).toBeChecked({ checked: data.showEmployeeSelection });
    }
    if (data.showSpaceSelection !== undefined) {
      await expect(
        page.getByRole('checkbox', { name: /Selección de sala/i }),
      ).toBeChecked({ checked: data.showSpaceSelection });
    }
  }
}

export async function expectCompanyInfoOnPublicWeb(
  page: Page,
  data: {
    description: string;
    websiteHost?: string;
    instagramHandle?: string;
  },
): Promise<void> {
  const slug = e2eCompanySlug();
  await page.goto(`${apps.public()}/${slug}/services`, {
    waitUntil: 'domcontentloaded',
  });
  await expect(page.getByText('Información').first()).toBeVisible({
    timeout: 60_000,
  });
  await dismissNextjsPortalIfPresent(page);
  const infoTab = page.getByRole('tab', { name: 'Información' });
  if (await infoTab.count()) {
    await infoTab.click();
  } else {
    await page.getByText('Información', { exact: true }).first().click();
  }
  await expect(page.getByText(data.description, { exact: true })).toBeVisible({
    timeout: 30_000,
  });
  if (data.websiteHost) {
    await expect(
      page.getByText(data.websiteHost, { exact: true }).first(),
    ).toBeVisible();
  }
  if (data.instagramHandle) {
    await expect(
      page.getByText(data.instagramHandle, { exact: true }).first(),
    ).toBeVisible();
  }
}
