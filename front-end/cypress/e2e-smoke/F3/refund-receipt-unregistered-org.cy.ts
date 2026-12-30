import { Initialize, setCommitteeEligibleReportTypes } from '../pages/loginPage';
import { currentYear, PageUtils } from '../pages/pageUtils';
import { TransactionDetailPage } from '../pages/transactionDetailPage';
import { TransactionTableColumns } from '../pages/f3xTransactionListPage';
import { ContactLookup } from '../pages/contactLookup';
import { ReportListPage } from '../pages/reportListPage';
import { DataSetup } from '../F3X/setup';
import { StartTransaction } from '../F3X/utils/start-transaction/start-transaction';
import { defaultScheduleFormData, ScheduleFormData } from '../models/TransactionFormModel';

type SetupResult = Awaited<ReturnType<typeof DataSetup>>;

function assertRowByExactType(typeLabel: string, lineNumber: string, amountText: string) {
  cy.get('tr[role="row"]')
    .filter((_, row) => {
      const cells = row.querySelectorAll('td');
      return (
        cells.length > TransactionTableColumns.amount &&
        cells[TransactionTableColumns.transaction_type]?.textContent?.trim() === typeLabel
      );
    })
    .first()
    .within(() => {
      cy.get('td').eq(TransactionTableColumns.line_number).should('contain', lineNumber);
      cy.get('td').eq(TransactionTableColumns.amount).should('contain', amountText);
    });
}

describe('Form 3 and Form 3X Refund of Receipt from Unregistered Organization', () => {
  beforeEach(() => {
    Initialize();
    setCommitteeEligibleReportTypes(['F3', 'F3X', 'F99', 'F1M']);
  });

  it('should create, edit, and clone Form 3 Refund of Receipt from Unregistered Organization and Void on SB20A', () => {
    cy.wrap(DataSetup({ f3: true, organization: true })).then((rawResult) => {
      const result = rawResult as SetupResult;
      ReportListPage.gotToReportTransactionListPage(result.report);

      // 1. Add Refund of Receipt from Unregistered Organization (non-Void) on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfReceiptFromUnregisteredOrganization();
      cy.contains('h1', 'Refund of Receipt from Unregistered Organization').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Organization');

      ContactLookup.getContact(result.organization.name);

      // Aggregate must not display; Election Info must display; Purpose is optional & editable
      cy.get('#aggregate').should('not.exist');
      cy.get('#entity_election_cycle_to_date').should('not.exist');
      cy.get('p-select:has([id^="electionType-"])').should('be.visible');
      cy.get('#purpose_description_label').should('contain', '(OPTIONAL)');
      cy.get('#purpose_description').should('be.enabled').and('not.have.attr', 'readonly');

      const refundData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 50,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'Other (O)',
        electionYear: currentYear,
        election_other_description: 'Special Runoff',
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(refundData, false, '', true, 'expenditure_date');

      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of Receipt from Unregistered Organization', '20(a)', '$50.00');

      // Verify edit + Clone menu item availability
      PageUtils.clickLink('Refund of Receipt from Unregistered Organization');
      cy.get('#electionYear').should('have.value', currentYear.toString());
      cy.get('#election_other_description').should('have.value', 'Special Runoff');
      cy.get('[data-cy="navigation-control-splitbutton"] .p-splitbutton-dropdown').click();
      cy.get('.p-tieredmenu:visible').should('contain', 'Clone');
      cy.get('body').click(0, 0);
      TransactionDetailPage.clickCancel();
      PageUtils.urlCheck('/list');

      // 2. Add Refund of Receipt from Unregistered Organization - Void on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfReceiptFromUnregisteredOrganizationVoid();
      cy.contains('h1', 'Refund of Receipt from Unregistered Organization - Void').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Organization');

      ContactLookup.getContact(result.organization.name);

      cy.get('#aggregate').should('not.exist');
      cy.get('#entity_election_cycle_to_date').should('not.exist');
      cy.get('p-select:has([id^="electionType-"])').should('be.visible');
      cy.get('#purpose_description_label').should('contain', '(SYSTEM-GENERATED)');
      cy.get('#purpose_description').should('have.value', 'Void').and('be.disabled').and('have.attr', 'readonly');

      const voidData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 50,
        date_received: new Date(currentYear, 2 - 1, 16),
        electionType: 'Primary (P)',
        electionYear: currentYear,
        election_other_description: '',
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(voidData, false, '', true, 'expenditure_date');
      cy.get('#amount').should('have.value', '-$50.00');

      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of Receipt from Unregistered Organization - Void', '20(a)', '-$50.00');
    });
  });

  it('should not show election information on Form 3X and should save on SB28A', () => {
    cy.wrap(DataSetup({ organization: true })).then((rawResult) => {
      const result = rawResult as SetupResult;
      ReportListPage.gotToReportTransactionListPage(result.report);

      // 1. Add non-Void on Form 3X
      StartTransaction.Disbursements().Refunds().RefundOfReceiptFromUnregisteredOrganization();
      cy.contains('h1', 'Refund of Receipt from Unregistered Organization').should('exist');
      ContactLookup.getContact(result.organization.name);

      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#electionYear').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(OPTIONAL)');
      cy.get('#purpose_description').should('be.enabled').and('not.have.attr', 'readonly');

      const f3xRefundData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 75,
        date_received: new Date(currentYear, 4 - 1, 15),
        electionType: undefined,
        electionYear: undefined,
        election_other_description: undefined,
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(f3xRefundData, false, '', true, 'expenditure_date');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of Receipt from Unregistered Organization', '28(a)', '$75.00');

      // 2. Add Void on Form 3X
      StartTransaction.Disbursements().Refunds().RefundOfReceiptFromUnregisteredOrganizationVoid();
      cy.contains('h1', 'Refund of Receipt from Unregistered Organization - Void').should('exist');
      ContactLookup.getContact(result.organization.name);

      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#electionYear').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(SYSTEM-GENERATED)');
      cy.get('#purpose_description').should('have.value', 'Void').and('be.disabled').and('have.attr', 'readonly');

      const f3xVoidData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 75,
        date_received: new Date(currentYear, 4 - 1, 16),
        electionType: undefined,
        electionYear: undefined,
        election_other_description: undefined,
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(f3xVoidData, false, '', true, 'expenditure_date');
      cy.get('#amount').should('have.value', '-$75.00');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of Receipt from Unregistered Organization - Void', '28(a)', '-$75.00');
    });
  });
});
