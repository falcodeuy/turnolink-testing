import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { apps } from './apps';
import { dismissNonEssentialOverlays } from './overlays';
import { loginProfessionalViaApi } from './professionalAuth';
import { assertNotProductionWriteContext } from './safety';

export const MESSAGE_SWITCHES = [
  'Notificaciones por email',
  'Notificaciones por WhatsApp',
  'Mostrar precio',
  'Mostrar seña',
  'Mostrar profesional',
  'Mostrar cambiar / cancelar reserva',
  'Enviar notificaciones de reserva pendiente',
] as const;

export type MessageSwitchName = (typeof MESSAGE_SWITCHES)[number];

export const REMINDER_OPTION_LABELS = [
  '6h antes del turno',
  '12h antes del turno',
  '24h antes del turno',
  '48h antes del turno',
  '72h antes del turno',
  'Apagados',
] as const;

export type ReminderOptionLabel = (typeof REMINDER_OPTION_LABELS)[number];

export type MessagesSettings = {
  switches: Record<MessageSwitchName, boolean>;
  reminder: string;
};

export async function gotoMessages(page: Page): Promise<void> {
  await loginProfessionalViaApi(page);
  await page.goto(`${apps.professional()}/portal/messages`, {
    waitUntil: 'domcontentloaded',
  });
  await dismissNonEssentialOverlays(page);
  await expect(
    page.getByRole('heading', { name: 'Mensajes', exact: true }),
  ).toBeVisible({
    timeout: 60_000,
  });
  await expect(
    page.getByRole('checkbox', {
      name: 'Notificaciones por email',
      exact: true,
    }),
  ).toBeVisible({ timeout: 30_000 });
}

export function messageSwitch(page: Page, name: MessageSwitchName) {
  return page.getByRole('checkbox', { name, exact: true });
}

export function reminderCombobox(page: Page) {
  return page.getByRole('combobox', { name: 'Recordatorio a clientes' });
}

export function whatsappPreview(page: Page) {
  return page.getByRole('paragraph').filter({
    hasText: 'Tecnología de Turnolink',
  });
}

export async function readMessagesSettings(
  page: Page,
): Promise<MessagesSettings> {
  const switches = {} as Record<MessageSwitchName, boolean>;
  for (const name of MESSAGE_SWITCHES) {
    switches[name] = await messageSwitch(page, name).isChecked();
  }
  return {
    switches,
    reminder: (await reminderCombobox(page).innerText()).trim(),
  };
}

async function waitForCompanyPatch(page: Page): Promise<void> {
  const patch = page.waitForResponse(
    (response) =>
      response.url().includes('/companies/') &&
      response.request().method() === 'PATCH',
    { timeout: 60_000 },
  );
  const response = await patch;
  expect(response.ok(), `company PATCH ${response.status()}`).toBeTruthy();
  await expect(page.getByText('Cambios guardados')).toBeVisible({
    timeout: 15_000,
  });
}

export async function setMessageSwitch(
  page: Page,
  name: MessageSwitchName,
  checked: boolean,
): Promise<void> {
  assertNotProductionWriteContext('update message notification settings');
  const box = messageSwitch(page, name);
  if ((await box.isChecked()) === checked) {
    return;
  }
  const patch = waitForCompanyPatch(page);
  await box.click();
  await patch;
  await expect(box).toBeChecked({ checked });
}

export async function setReminderTiming(
  page: Page,
  label: ReminderOptionLabel | string,
): Promise<void> {
  assertNotProductionWriteContext('update reminder timing');
  const combo = reminderCombobox(page);
  if ((await combo.innerText()).trim() === label) {
    return;
  }
  await combo.click();
  const option = page.getByRole('option', { name: label, exact: true });
  await expect(option).toBeVisible();
  const patch = waitForCompanyPatch(page);
  await option.click();
  await patch;
  await expect(combo).toContainText(label);
}

export async function restoreMessagesSettings(
  page: Page,
  original: MessagesSettings,
): Promise<void> {
  await gotoMessages(page);
  for (const name of MESSAGE_SWITCHES) {
    await setMessageSwitch(page, name, original.switches[name]);
  }
  await setReminderTiming(page, original.reminder);
}
