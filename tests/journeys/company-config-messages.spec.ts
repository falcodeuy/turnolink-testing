import { expect, test } from '../../fixtures/e2e';
import {
  gotoMessages,
  readMessagesSettings,
  reminderCombobox,
  restoreMessagesSettings,
  setMessageSwitch,
  setReminderTiming,
  whatsappPreview,
} from '../../src/messagesConfig';

test.describe('@journey company config messages', () => {
  test('Mensajes flags persist, preview omits hidden lines, restore', async ({
    loggedInProfessionalPage,
    localWrites: _localWrites,
  }) => {
    await gotoMessages(loggedInProfessionalPage);
    const original = await readMessagesSettings(loggedInProfessionalPage);

    try {
      await setMessageSwitch(
        loggedInProfessionalPage,
        'Mostrar profesional',
        true,
      );
      await setMessageSwitch(loggedInProfessionalPage, 'Mostrar precio', true);
      await setMessageSwitch(
        loggedInProfessionalPage,
        'Mostrar cambiar / cancelar reserva',
        true,
      );

      await expect(whatsappPreview(loggedInProfessionalPage)).toContainText(
        '👤 Ana',
      );
      await expect(whatsappPreview(loggedInProfessionalPage)).toContainText(
        '💰 Precio:',
      );
      await expect(
        loggedInProfessionalPage.getByText('Cambiar reserva', { exact: true }),
      ).toHaveCount(2);

      await setMessageSwitch(
        loggedInProfessionalPage,
        'Mostrar profesional',
        false,
      );
      await expect(whatsappPreview(loggedInProfessionalPage)).not.toContainText(
        '👤 Ana',
      );
      await expect(
        loggedInProfessionalPage.getByText('Turno con:', { exact: false }),
      ).toHaveCount(0);

      await setMessageSwitch(loggedInProfessionalPage, 'Mostrar precio', false);
      await setMessageSwitch(loggedInProfessionalPage, 'Mostrar seña', false);
      await expect(whatsappPreview(loggedInProfessionalPage)).not.toContainText(
        '💰',
      );
      await expect(whatsappPreview(loggedInProfessionalPage)).not.toContainText(
        '💰 -',
      );

      await setMessageSwitch(
        loggedInProfessionalPage,
        'Mostrar cambiar / cancelar reserva',
        false,
      );
      await expect(
        loggedInProfessionalPage.getByText('Cambiar reserva', { exact: true }),
      ).toHaveCount(0);
      await expect(whatsappPreview(loggedInProfessionalPage)).toContainText(
        '📍 Dirección:',
      );

      await setReminderTiming(loggedInProfessionalPage, 'Apagados');
      await loggedInProfessionalPage.reload({ waitUntil: 'domcontentloaded' });
      await expect(
        loggedInProfessionalPage.getByRole('heading', {
          name: 'Mensajes',
          exact: true,
        }),
      ).toBeVisible({ timeout: 60_000 });
      await expect(reminderCombobox(loggedInProfessionalPage)).toContainText(
        'Apagados',
      );
      await expect(
        loggedInProfessionalPage.getByRole('checkbox', {
          name: 'Mostrar profesional',
          exact: true,
        }),
      ).not.toBeChecked();
    } finally {
      await restoreMessagesSettings(loggedInProfessionalPage, original);
    }
  });
});
