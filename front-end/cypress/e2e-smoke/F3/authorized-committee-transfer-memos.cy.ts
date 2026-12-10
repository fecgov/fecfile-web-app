import { Initialize, setCommitteeEligibleReportTypes } from '../pages/loginPage';
import { currentYear, PageUtils } from '../pages/pageUtils';
import { TransactionDetailPage } from '../pages/transactionDetailPage';
import { TransactionListPage, TransactionTableColumns } from '../pages/f3xTransactionListPage';
import { ContactLookup } from '../pages/contactLookup';
import { ReportListPage } from '../pages/reportListPage';
import { DataSetup } from '../F3X/setup';
import { StartTransaction } from '../F3X/utils/start-transaction/start-transaction';
import { defaultScheduleFormData, ScheduleFormData } from '../models/TransactionFormModel';

describe('Form 3 Authorized Committee Transfer Memos', () => {
  beforeEach(() => {
    Initialize();
    setCommitteeEligibleReportTypes(['F3', 'F3X', 'F99', 'F1M']);
  });

  it('should create an Authorized Committee Transfer and its Party and PAC AC Transfer Memos', () => {
    cy.wrap(DataSetup({ f3: true, committee: true, committee2: true, candidate: true })).then((result: any) => {
      ReportListPage.gotToReportTransactionListPage(result.report);

      // Create parent Authorized Committee Transfer
      StartTransaction.Receipts().Transfers().AuthorizedCommittee();

      ContactLookup.getCommittee(result.committee);
      ContactLookup.getCandidate(result.candidate, [], [], '#contact_2_lookup');

      const parentData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 5000,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'Primary (P)',
        electionYear: currentYear.toString(),
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(parentData, false, '', true, 'contribution_date');

      // Click "Save & add memo" dropdown -> Party
      const alias = PageUtils.getAlias('');
      cy.get(alias).find('[data-cy="navigation-control-dropdown"]').first().click();
      cy.get(alias).find('[data-cy="navigation-control-dropdown-option"]').contains('Party').click();

      // Verify Party Authorized Committee Transfer Memo form
      cy.contains('h1', 'Party Authorized Committee Transfer Memo').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      // Enter Party memo details
      ContactLookup.getCommittee(result.committee2);
      cy.get('p-checkbox[inputid="memo_code"]').should('have.class', 'p-checkbox-checked');
      cy.get('#purpose_description').should('have.value', `Authorized Committee Memo: ${result.committee.name}`);
      cy.get('#purpose_description').should('have.attr', 'readonly');
      const partyMemoData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 1000,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'Primary (P)',
        electionYear: currentYear.toString(),
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(partyMemoData, false, '', false, 'contribution_date');

      // Click "Save & add memo" dropdown -> PAC
      cy.get(alias).find('[data-cy="navigation-control-dropdown"]').first().click();
      cy.get(alias).find('[data-cy="navigation-control-dropdown-option"]').contains('PAC').click();

      // Verify PAC Authorized Committee Transfer Memo form
      cy.contains('h1', 'PAC Authorized Committee Transfer Memo').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Committee');

      // Enter PAC memo details
      ContactLookup.getCommittee(result.committee2);
      cy.get('p-checkbox[inputid="memo_code"]').should('have.class', 'p-checkbox-checked');
      cy.get('#purpose_description').should('have.value', `Authorized Committee Memo: ${result.committee.name}`);
      cy.get('#purpose_description').should('have.attr', 'readonly');
      cy.get('p-select:has([id^="electionType-"])')
        .should('not.have.class', 'p-disabled')
        .and('not.contain', 'Primary (P)');
      cy.get('#electionYear').should('be.enabled').and('have.value', '');
      cy.get('#election_other_description').should('be.enabled').and('have.value', '');
      const pacMemoData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 500,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'General (G)',
        electionYear: currentYear.toString(),
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(pacMemoData, false, '', false, 'contribution_date');

      // Save and return to list
      TransactionDetailPage.clickSave();

      // Verify on transaction list page
      PageUtils.urlCheck('/list');
      cy.contains('Transactions in this report').should('exist');

      // Check parent transaction row
      cy.contains('tr[role="row"]', 'Authorized Committee Transfer').within(() => {
        cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
        cy.get('td').eq(TransactionTableColumns.memo_code).should('not.contain', 'Y');
        cy.get('td').eq(TransactionTableColumns.amount).should('contain', '$5,000.00');
      });

      // Check Party Memo row
      cy.contains('tr[role="row"]', 'Party Authorized Committee Transfer Memo').within(() => {
        cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
        cy.get('td').eq(TransactionTableColumns.memo_code).should('contain', 'Y');
        cy.get('td').eq(TransactionTableColumns.amount).should('contain', '$1,000.00');
      });

      // Check PAC Memo row
      cy.contains('tr[role="row"]', 'PAC Authorized Committee Transfer Memo').within(() => {
        cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
        cy.get('td').eq(TransactionTableColumns.memo_code).should('contain', 'Y');
        cy.get('td').eq(TransactionTableColumns.amount).should('contain', '$500.00');
      });

      // Verify Reattribute action does NOT exist for the memos
      TransactionListPage.assertTransactionActionDoesNotExist('Party Authorized Committee Transfer Memo', 'Reattribute');
      TransactionListPage.assertTransactionActionDoesNotExist('PAC Authorized Committee Transfer Memo', 'Reattribute');
    });
  });
});
