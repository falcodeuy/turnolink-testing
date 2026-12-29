import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import {
  expectCompanyBasicDataInPanel,
  updateCompanyBasicDataInPanel,
} from './companyConfig';
import { openCompanyScreen, selectCompanyTab } from './companyScreens';
import { loginProfessionalViaApi } from './professionalAuth';

export const E2E_ROOM_PHOTO_AND_TEXT = 'E2E Sala foto y texto';
export const E2E_ROOM_PHOTO_ONLY = 'E2E Sala solo foto';
export const E2E_ROOM_TEXT_ONLY = 'E2E Sala solo texto';
export const E2E_ROOM_PLAIN = 'E2E Sala simple';
export const E2E_SHARED_RESOURCE_NAME = 'E2E Recurso compartido';
export const E2E_SECONDARY_EMPLOYEE_NAME = 'E2E Appointment Pro';

export async function expectAppointmentRoomsConfigInPanel(
  page: Page,
): Promise<void> {
  await loginProfessionalViaApi(page);
  await openCompanyScreen(page);
  await selectCompanyTab(page, 'Salas');
  const table = page.getByRole('table', { name: 'Salas' });
  await expect(
    table.getByText(E2E_ROOM_PHOTO_AND_TEXT, { exact: true }),
  ).toBeVisible({
    timeout: 30_000,
  });
  await expect(table.getByText(E2E_ROOM_PHOTO_ONLY, { exact: true })).toBeVisible();
  await expect(table.getByText(E2E_ROOM_TEXT_ONLY, { exact: true })).toBeVisible();
  await expect(table.getByText(E2E_ROOM_PLAIN, { exact: true })).toBeVisible();

  await selectCompanyTab(page, 'Recursos compartidos');
  await expect(
    page.getByRole('button', {
      name: `Editar recurso compartido ${E2E_SHARED_RESOURCE_NAME}`,
    }),
  ).toBeVisible({ timeout: 30_000 });

  await expectCompanyBasicDataInPanel(page, {
    showEmployeeSelection: true,
    showSpaceSelection: true,
  });
}

export async function disableAppointmentPickersInPanel(page: Page): Promise<void> {
  await updateCompanyBasicDataInPanel(page, {
    showEmployeeSelection: false,
    showSpaceSelection: false,
  });
}
