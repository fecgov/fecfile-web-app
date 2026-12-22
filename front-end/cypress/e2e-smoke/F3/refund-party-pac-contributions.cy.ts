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
      return cells.length > TransactionTableColumns.amount && cells[TransactionTableColumns.transaction_type]?.textContent?.trim() === typeLabel;
    })
    .first()
    .within(() => {
      cy.get('td').eq(TransactionTableColumns.line_number).should('contain', lineNumber);
      cy.get('td').eq(TransactionTableColumns.amount).should('contain', amountText);
    });
}

describe('Form 3 and Form 3X PAC and Party Contribution Refunds', () => {
  beforeEach(() => {
    Initialize();
    setCommitteeEligibleReportTypes(['F3', 'F3X', 'F99', 'F1M']);
  });

  it('should create, edit, and clone Form 3 Refund of PAC Contribution and Void on SB20C', () => {
    cy.wrap(DataSetup({ f3: true, committee: true })).then((rawResult) => {
      const result = rawResult as SetupResult;
      ReportListPage.gotToReportTransactionListPage(result.report);

      // 1. Add Refund of PAC Contribution (non-Void) on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfPacContribution();
      cy.contains('h1', 'Refund of PAC Contribution').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      ContactLookup.getCommittee(result.committee);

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
        election_other_description: 'Special Caucus',
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(refundData, false, '', true, 'expenditure_date');

      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of PAC Contribution', '20(c)', '$50.00');

      // Verify edit + Clone menu item availability
      PageUtils.clickLink('Refund of PAC Contribution');
      cy.get('#electionYear').should('have.value', currentYear.toString());
      cy.get('#election_other_description').should('have.value', 'Special Caucus');
      cy.get('[data-cy="navigation-control-splitbutton"] .p-splitbutton-dropdown').click();
      cy.get('.p-tieredmenu:visible').should('contain', 'Clone');
      cy.get('body').click(0, 0);
      TransactionDetailPage.clickCancel();
      PageUtils.urlCheck('/list');

      // 2. Add Refund of PAC Contribution - Void on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfPacContributionVoid();
      cy.contains('h1', 'Refund of PAC Contribution - Void').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      ContactLookup.getCommittee(result.committee);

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
      assertRowByExactType('Refund of PAC Contribution - Void', '20(c)', '-$50.00');
    });
  });

  it('should create Form 3 Refund of Party Contribution and Void on SB20B', () => {
    cy.wrap(DataSetup({ f3: true, committee: true })).then((rawResult) => {
      const result = rawResult as SetupResult;
      ReportListPage.gotToReportTransactionListPage(result.report);

      // 1. Add Refund of Party Contribution (non-Void) on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfPartyContribution();
      cy.contains('h1', 'Refund of Party Contribution').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      ContactLookup.getCommittee(result.committee);

      cy.get('#aggregate').should('not.exist');
      cy.get('#entity_election_cycle_to_date').should('not.exist');
      cy.get('p-select:has([id^="electionType-"])').should('be.visible');
      cy.get('#purpose_description_label').should('contain', '(OPTIONAL)');
      cy.get('#purpose_description').should('be.enabled').and('not.have.attr', 'readonly');

      const refundData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 50,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'General (G)',
        electionYear: currentYear,
        election_other_description: '',
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(refundData, false, '', true, 'expenditure_date');

      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');
      assertRowByExactType('Refund of Party Contribution', '20(b)', '$50.00');

      // 2. Add Refund of Party Contribution - Void on Form 3
      StartTransaction.Disbursements().Refunds().RefundOfPartyContributionVoid();
      cy.contains('h1', 'Refund of Party Contribution - Void').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      ContactLookup.getCommittee(result.committee);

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
      assertRowByExactType('Refund of Party Contribution - Void', '20(b)', '-$50.00');
    });
  });

  it('should keep Form 3X PAC and Party Refunds on SB28C/SB28B without Election Information', () => {
    cy.wrap(DataSetup({ committee: true })).then((rawResult) => {
      const result = rawResult as SetupResult;
      ReportListPage.gotToReportTransactionListPage(result.report);

      // 1. F3X Refund of PAC Contribution -> 28(c), no Election Info
      StartTransaction.Disbursements().Refunds().RefundOfPacContribution();
      ContactLookup.getCommittee(result.committee);
      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(OPTIONAL)');
      const f3xData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 75,
        date_received: new Date(currentYear, 5 - 1, 15),
        electionType: undefined,
        electionYear: undefined,
        election_other_description: '',
        purpose_description: '',
        category_code: '',
      };
      TransactionDetailPage.enterScheduleFormData(f3xData, false, '', true, 'expenditure_date');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      assertRowByExactType('Refund of PAC Contribution', '28(c)', '$75.00');

      // 2. F3X Refund of PAC Contribution - Void -> 28(c), no Election Info, system-generated Void
      StartTransaction.Disbursements().Refunds().RefundOfPacContributionVoid();
      ContactLookup.getCommittee(result.committee);
      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(SYSTEM-GENERATED)');
      cy.get('#purpose_description').should('have.value', 'Void').and('be.disabled').and('have.attr', 'readonly');
      TransactionDetailPage.enterScheduleFormData(f3xData, false, '', true, 'expenditure_date');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      assertRowByExactType('Refund of PAC Contribution - Void', '28(c)', '-$75.00');

      // 3. F3X Refund of Party Contribution -> 28(b), no Election Info
      StartTransaction.Disbursements().Refunds().RefundOfPartyContribution();
      ContactLookup.getCommittee(result.committee);
      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(OPTIONAL)');
      TransactionDetailPage.enterScheduleFormData(f3xData, false, '', true, 'expenditure_date');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      assertRowByExactType('Refund of Party Contribution', '28(b)', '$75.00');

      // 4. F3X Refund of Party Contribution - Void -> 28(b), no Election Info, system-generated Void
      StartTransaction.Disbursements().Refunds().RefundOfPartyContributionVoid();
      ContactLookup.getCommittee(result.committee);
      cy.get('p-select:has([id^="electionType-"])').should('not.exist');
      cy.get('#purpose_description_label').should('contain', '(SYSTEM-GENERATED)');
      cy.get('#purpose_description').should('have.value', 'Void').and('be.disabled').and('have.attr', 'readonly');
      TransactionDetailPage.enterScheduleFormData(f3xData, false, '', true, 'expenditure_date');
      TransactionDetailPage.clickSave();
      PageUtils.urlCheck('/list');
      assertRowByExactType('Refund of Party Contribution - Void', '28(b)', '-$75.00');
    });
  });
});
