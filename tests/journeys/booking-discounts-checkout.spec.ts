import { test, expect } from '../../fixtures/e2e';
import { expectAppointmentInProfessionalPanel } from '../../src/appointments';
import { bookAppointmentOnPublicWeb } from '../../src/booking';
import {
  expectPromoCodeInPanel,
  setVolumeDiscountActiveInPanel,
} from '../../src/discountConfig';
import { prepareE2eScenarioForSlug } from '../../src/djangoManage';
import { uniqueEmail, uniqueLabel, uniquePhone } from '../../src/unique';

test.describe('@journey appointment discounts checkout', () => {
  test.afterEach(({ workerCompany }) => {
    prepareE2eScenarioForSlug('appointment', workerCompany.slug);
  });

  test('volume on + promo code → book two services → panel', async ({
    createRecordedContext,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    const clientName = uniqueLabel('E2E DiscOn');
    const phone = uniquePhone();
    const email = uniqueEmail('e2e.discon');

    const panelContext = await createRecordedContext();
    const panelPage = await panelContext.newPage();
    await expectPromoCodeInPanel(panelPage, 'E2ESAVE10');
    await setVolumeDiscountActiveInPanel(panelPage, true);

    const publicContext = await createRecordedContext();
    const publicPage = await publicContext.newPage();
    await bookAppointmentOnPublicWeb(publicPage, {
      clientName,
      phone,
      email,
      variantNames: ['30 min', 'Vol extra'],
      expectVolumeDiscount: true,
      promoCode: 'E2ESAVE10',
      expectPayableTotal: 729,
    });

    await expect(
      publicPage.getByRole('heading', {
        name: /reserva confirmada|pago exitoso|pago pendiente/i,
      }),
    ).toBeVisible();
    await expectAppointmentInProfessionalPanel(panelPage, clientName, {
      price: 729,
    });
  });

  test('volume on without promo → book two services → panel', async ({
    createRecordedContext,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    const clientName = uniqueLabel('E2E DiscVol');
    const phone = uniquePhone();
    const email = uniqueEmail('e2e.discvol');

    const publicContext = await createRecordedContext();
    const publicPage = await publicContext.newPage();
    await bookAppointmentOnPublicWeb(publicPage, {
      clientName,
      phone,
      email,
      variantNames: ['30 min', 'Vol extra'],
      expectVolumeDiscount: true,
      expectPayableTotal: 810,
    });

    const panelContext = await createRecordedContext();
    const panelPage = await panelContext.newPage();
    await expectAppointmentInProfessionalPanel(panelPage, clientName, {
      price: 810,
    });
  });

  test('volume off → two services book without volume or promo → panel', async ({
    createRecordedContext,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('booking-discounts', workerCompany.slug);
    const clientName = uniqueLabel('E2E DiscOff');
    const phone = uniquePhone();
    const email = uniqueEmail('e2e.discoff');

    const panelContext = await createRecordedContext();
    const panelPage = await panelContext.newPage();
    await setVolumeDiscountActiveInPanel(panelPage, false);

    try {
      const publicContext = await createRecordedContext();
      const publicPage = await publicContext.newPage();
      await bookAppointmentOnPublicWeb(publicPage, {
        clientName,
        phone,
        email,
        variantNames: ['30 min', 'Vol extra'],
        expectNoVolumeDiscount: true,
        expectPayableTotal: 900,
      });
      await expectAppointmentInProfessionalPanel(panelPage, clientName, {
        price: 900,
      });
    } finally {
      await setVolumeDiscountActiveInPanel(panelPage, true);
    }
  });
});
