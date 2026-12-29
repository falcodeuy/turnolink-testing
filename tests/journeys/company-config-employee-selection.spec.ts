import { expect, test } from '../../fixtures/e2e';
import { apps } from '../../src/apps';
import { e2eCompanySlug } from '../../src/booking';
import { reachAppointmentAvailability } from '../../src/bookingCore';
import {
  expectCompanyBasicDataInPanel,
  updateCompanyBasicDataInPanel,
} from '../../src/companyConfig';
import { prepareE2eScenarioForSlug } from '../../src/djangoManage';
import { dismissNextjsPortalIfPresent } from '../../src/overlays';

test.describe('@journey company config employee selection', () => {
  test('toggle off → on persiste; con 1 pro el funnel va a disponibilidad', async ({
    createRecordedContext,
    loggedInProfessionalPage,
    localWrites: _localWrites,
    workerCompany,
  }) => {
    prepareE2eScenarioForSlug('appointment', workerCompany.slug);
    try {
      await updateCompanyBasicDataInPanel(loggedInProfessionalPage, {
        showEmployeeSelection: false,
      });
      await expectCompanyBasicDataInPanel(loggedInProfessionalPage, {
        showEmployeeSelection: false,
      });
      await updateCompanyBasicDataInPanel(loggedInProfessionalPage, {
        showEmployeeSelection: true,
      });
      await expectCompanyBasicDataInPanel(loggedInProfessionalPage, {
        showEmployeeSelection: true,
      });

      const publicContext = await createRecordedContext();
      const publicPage = await publicContext.newPage();
      await publicPage.goto(`${apps.public()}/${e2eCompanySlug()}/services`, {
        waitUntil: 'domcontentloaded',
      });
      await dismissNextjsPortalIfPresent(publicPage);
      await reachAppointmentAvailability(
        publicPage,
        publicPage
          .getByRole('button')
          .filter({ has: publicPage.getByText('30 min', { exact: true }) })
          .first(),
      );
      await expect(
        publicPage.getByRole('heading', { name: /disponibilidad/i }),
      ).toBeVisible();
    } finally {
      await updateCompanyBasicDataInPanel(loggedInProfessionalPage, {
        showEmployeeSelection: false,
      });
    }
  });
});
