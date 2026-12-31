import { expect, test } from '../../../fixtures/e2e';
import {
  MESSAGE_SWITCHES,
  REMINDER_OPTION_LABELS,
  reminderCombobox,
  whatsappPreview,
} from '../../../src/messagesConfig';
import { openMessagesMidpoint } from '../../../src/screenMidpoints';

test.describe('@screen configuration messages fields', () => {
  test('shows channel, reminder, content flags and preview', async ({
    recordedPage,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
  }) => {
    await openMessagesMidpoint(recordedPage);

    await expect(
      recordedPage.getByRole('heading', {
        name: '¿Por dónde y cuándo avisamos?',
      }),
    ).toBeVisible();
    await expect(
      recordedPage.getByRole('heading', {
        name: '¿Qué ven tus clientes en las notificaciones?',
      }),
    ).toBeVisible();

    for (const name of MESSAGE_SWITCHES) {
      await expect(
        recordedPage.getByRole('checkbox', { name, exact: true }),
      ).toBeVisible();
    }

    await reminderCombobox(recordedPage).click();
    for (const label of REMINDER_OPTION_LABELS) {
      await expect(
        recordedPage.getByRole('option', { name: label, exact: true }),
      ).toBeVisible();
    }
    await recordedPage.keyboard.press('Escape');

    await expect(
      recordedPage.getByText('Así lo reciben hoy tus clientes'),
    ).toBeVisible();
    await expect(recordedPage.getByText('Email', { exact: true })).toBeVisible();
    await expect(
      recordedPage.getByText('WhatsApp', { exact: true }),
    ).toBeVisible();
    await expect(whatsappPreview(recordedPage)).toBeVisible();
    await expect(whatsappPreview(recordedPage)).not.toContainText('💰 -');
    await expect(
      recordedPage.getByText('👤 -', { exact: true }),
    ).toHaveCount(0);
  });
});
