import { test, expect } from '../../fixtures/e2e';
import { apps } from '../../src/apps';
import { expectAppointmentInProfessionalPanel } from '../../src/appointments';
import {
  disableAppointmentPickersInPanel,
  E2E_ROOM_PHOTO_AND_TEXT,
  E2E_ROOM_PLAIN,
  E2E_SECONDARY_EMPLOYEE_NAME,
  expectAppointmentRoomsConfigInPanel,
} from '../../src/appointmentRoomsConfig';
import { bookAppointmentOnPublicWeb } from '../../src/booking';
import {
  clickPublicServiceIfCatalogVisible,
  e2eCompanySlug,
} from '../../src/bookingCore';
import { prepareE2eScenarioForSlug } from '../../src/djangoManage';
import { dismissNextjsPortalIfPresent } from '../../src/overlays';
import { uniqueEmail, uniqueLabel, uniquePhone } from '../../src/unique';

test.describe('@journey appointment rooms config and booking', () => {
  test('panel rooms + pickers on → book with professional and room → panel', async ({
    createRecordedContext,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('appointment-rooms', workerCompany.slug);
    const clientName = uniqueLabel('E2E RoomBook');
    const phone = uniquePhone();
    const email = uniqueEmail('e2e.roombook');

    try {
      const panelContext = await createRecordedContext();
      const panelPage = await panelContext.newPage();
      await expectAppointmentRoomsConfigInPanel(panelPage);

      const publicContext = await createRecordedContext();
      const publicPage = await publicContext.newPage();
      await bookAppointmentOnPublicWeb(publicPage, {
        clientName,
        phone,
        email,
        employeeName: E2E_SECONDARY_EMPLOYEE_NAME,
        spaceName: E2E_ROOM_PLAIN,
        expectSpaceName: E2E_ROOM_PLAIN,
        expectNoVolumeDiscount: true,
        promoCode: 'E2ESAVE10',
        expectPayableTotal: 450,
        assertRoomCards: true,
      });

      await expectAppointmentInProfessionalPanel(panelPage, clientName, {
        employeeName: E2E_SECONDARY_EMPLOYEE_NAME,
        spaceName: E2E_ROOM_PLAIN,
        price: 450,
      });
    } finally {
      prepareE2eScenarioForSlug('appointment', workerCompany.slug);
    }
  });

  test('pickers off skip professional and room steps → book → panel', async ({
    createRecordedContext,
    localWrites: _localWrites,
    seededProfessional: _seededProfessional,
    seededCompany: _seededCompany,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('appointment-rooms', workerCompany.slug);
    const clientName = uniqueLabel('E2E RoomSkip');
    const phone = uniquePhone();
    const email = uniqueEmail('e2e.roomskip');

    try {
      const panelContext = await createRecordedContext();
      const panelPage = await panelContext.newPage();
      await disableAppointmentPickersInPanel(panelPage);

      const publicContext = await createRecordedContext();
      const publicPage = await publicContext.newPage();
      await publicPage.goto(`${apps.public()}/${e2eCompanySlug()}/services`, {
        waitUntil: 'domcontentloaded',
      });
      await dismissNextjsPortalIfPresent(publicPage);
      await clickPublicServiceIfCatalogVisible(publicPage);
      await expect(publicPage).toHaveURL(/\/services\/availability\/?$/, {
        timeout: 60_000,
      });

      await bookAppointmentOnPublicWeb(publicPage, {
        clientName,
        phone,
        email,
      });

      await expectAppointmentInProfessionalPanel(panelPage, clientName, {
        spaceName: E2E_ROOM_PHOTO_AND_TEXT,
      });
    } finally {
      prepareE2eScenarioForSlug('appointment', workerCompany.slug);
    }
  });
});
