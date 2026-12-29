import { test, expect } from '../../../fixtures/e2e';
import { openBookingPreviewEmptyFormMidpoint } from '../../../src/screenMidpoints';

test.describe('@screen @validation booking preview form guards', () => {
  test('validates required contact fields, full name, and optional email', async ({
    recordedPage,
    localWrites: _localWrites,
    seededCompany: _seededCompany,
  }) => {
    await openBookingPreviewEmptyFormMidpoint(recordedPage);

    await expect(
      recordedPage.getByRole('heading', { name: '¡Ya casi!' }),
    ).toBeVisible();
    await expect(
      recordedPage.getByText('30 min', { exact: true }),
    ).toBeVisible();
    await expect(recordedPage.getByText(/Te atiende E2E Owner/i)).toBeVisible();

    const name = recordedPage.getByLabel(/^Nombre y apellido/);
    const phone = recordedPage.getByLabel(/^Teléfono/);
    const email = recordedPage.getByLabel(/^Email/);
    const confirm = recordedPage.getByRole('button', {
      name: /confirmar|pagar/i,
    });

    await expect(name).toHaveAttribute('required', '');
    await expect(phone).toHaveAttribute('required', '');
    await expect(email).not.toHaveAttribute('required', '');
    let checkoutRequests = 0;
    recordedPage.on('request', (request) => {
      if (request.method() === 'POST' && /\/checkout\/?$/.test(request.url())) {
        checkoutRequests += 1;
      }
    });

    await confirm.click();
    await expect(name).toBeFocused();
    await expect(
      recordedPage.getByText('Este campo es requerido', { exact: true }),
    ).toHaveCount(2);

    await name.fill('Ana');
    await phone.fill('099123123');
    await name.blur();
    await expect(
      recordedPage.getByText('Ingresá nombre y apellido', { exact: true }),
    ).toBeVisible();
    await confirm.click();
    await expect(name).toBeFocused();

    await name.fill('Ana Pérez');

    await email.fill('email-invalido');
    await email.blur();
    await expect(
      recordedPage.getByText('Ingresá un email válido', { exact: true }),
    ).toBeVisible();
    await confirm.click();
    await expect(email).toBeFocused();
    expect(checkoutRequests).toBe(0);

    await email.fill('ana@example.test');
    await expect(
      recordedPage.getByText('Ingresá un email válido', { exact: true }),
    ).toHaveCount(0);
  });
});
