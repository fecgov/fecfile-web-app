import { Initialize, setCommitteeEligibleReportTypes } from '../pages/loginPage';
import { currentYear, PageUtils } from '../pages/pageUtils';
import { TransactionDetailPage } from '../pages/transactionDetailPage';
import { TransactionListPage, TransactionTableColumns } from '../pages/f3xTransactionListPage';
import { ContactLookup } from '../pages/contactLookup';
import { ReportListPage } from '../pages/reportListPage';
import { DataSetup } from '../F3X/setup';
import { StartTransaction } from '../F3X/utils/start-transaction/start-transaction';
import { defaultScheduleFormData, ScheduleFormData } from '../models/TransactionFormModel';

describe('Form 3 Partnership Joint Fundraising Transfer Memos', () => {
  beforeEach(() => {
    Initialize();
    setCommitteeEligibleReportTypes(['F3', 'F3X', 'F99', 'F1M']);
  });

  it('should create Partnership and Partnership Attribution JF Transfer Memos with cascading purpose descriptions and inherited election info', () => {
    cy.wrap(
      DataSetup({
        f3: true,
        committee: true,
        organization: true,
        individual: true,
        individual2: true,
      }),
    ).then((result: any) => {
      ReportListPage.gotToReportTransactionListPage(result.report);

      // Tier 1: Create parent Joint Fundraising Transfer
      StartTransaction.Receipts().Transfers().JointFundraising();

      ContactLookup.getCommittee(result.committee);

      const parentData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 5000,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'Primary (P)',
        electionYear: currentYear.toString(),
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(parentData, false, '', true, 'contribution_date');

      // Click "Save & add memo" -> Partnership Receipt
      const alias = PageUtils.getAlias('');
      cy.get(alias).find('[data-cy="navigation-control-dropdown"]').first().click();
      cy.get(alias).find('[data-cy="navigation-control-dropdown-option"]').contains('Partnership Receipt').click();

      // Tier 2: Partnership Receipt Joint Fundraising Transfer Memo
      cy.contains('h1', 'Partnership Receipt Joint Fundraising Transfer Memo').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Organization');

      ContactLookup.getContact(result.organization.name);

      cy.get('p-checkbox[inputid="memo_code"]').should('have.class', 'p-checkbox-checked');
      cy.get('#purpose_description').should(
        'have.value',
        'Partnership attributions do not meet itemization threshold.',
      );
      cy.get('#purpose_description').should('have.attr', 'readonly');
      cy.get('p-select:has([id^="electionType-"])')
        .should('not.have.class', 'p-disabled')
        .and('not.contain', 'Primary (P)');
      cy.get('#electionYear').should('be.enabled').and('have.value', '');
      cy.get('#election_other_description').should('be.enabled').and('have.value', '');

      const partnershipMemoData: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 500,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: 'General (G)',
        electionYear: currentYear.toString(),
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(partnershipMemoData, false, '', false, 'contribution_date');

      // Click "Save & add memo" -> Partnership Attribution
      cy.get(alias).find('[data-cy="navigation-control-dropdown"]').first().click();
      cy.get(alias).find('[data-cy="navigation-control-dropdown-option"]').contains('Partnership Attribution').click();

      // Tier 3 (#1): Partnership Attribution Joint Fundraising Transfer Memo (itemized: $300 > $200)
      cy.contains('h1', 'Partnership Attribution Joint Fundraising Transfer Memo').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Individual');
      // Parent ORG contact should NOT be pre-populated
      cy.get('#amount').should('not.exist');

      ContactLookup.getContact(result.individual.last_name);

      cy.get('p-checkbox[inputid="memo_code"]').should('have.class', 'p-checkbox-checked');
      cy.get('#purpose_description').should('have.value', `JF Memo: ${result.committee.name} (Partnership Attribution)`);
      cy.get('#purpose_description').should('have.attr', 'readonly');

      // Verify inherited election info from Tier 2 is read-only
      cy.get('p-select:has([id^="electionType-"])').should('have.class', 'p-disabled');
      PageUtils.valueCheck('p-select:has([id^="electionType-"])', 'General (G)');
      cy.get('#electionYear').should('be.disabled').and('have.value', currentYear.toString());
      cy.get('#election_other_description').should('be.disabled');

      const attribution1Data: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 300,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: undefined,
        electionYear: undefined,
        election_other_description: undefined,
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(attribution1Data, false, '', false, 'contribution_date');

      // Click "Save & add memo" -> add a second Partnership Attribution JF Transfer Memo
      cy.get(alias).find('[data-cy="navigation-control-dropdown"]').first().click();
      cy.get(alias).find('[data-cy="navigation-control-dropdown-option"]').contains('Partnership Attribution').click();

      // Tier 3 (#2): Partnership Attribution Joint Fundraising Transfer Memo (unitemized: $100 <= $200)
      cy.get('#amount').should('not.exist');
      cy.contains('h1', 'Partnership Attribution Joint Fundraising Transfer Memo').should('exist');
      cy.get('#entity_type_dropdown').should('contain', 'Individual');
      ContactLookup.getContact(result.individual2.last_name);

      cy.get('#purpose_description').should('have.value', `JF Memo: ${result.committee.name} (Partnership Attribution)`);
      cy.get('#electionYear').should('be.disabled').and('have.value', currentYear.toString());
      cy.get('#election_other_description').should('be.disabled');

      const attribution2Data: ScheduleFormData = {
        ...defaultScheduleFormData,
        amount: 100,
        date_received: new Date(currentYear, 2 - 1, 15),
        electionType: undefined,
        electionYear: undefined,
        election_other_description: undefined,
        purpose_description: '',
      };
      TransactionDetailPage.enterScheduleFormData(attribution2Data, false, '', false, 'contribution_date');
      TransactionDetailPage.clickInlineSave();

      // Verify transaction list table
      cy.contains('Transactions in this report').should('exist');
      cy.get('tbody tr').should('have.length', 4);

      cy.get('tbody tr')
        .eq(0)
        .within(() => {
          cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
          cy.get('td').eq(TransactionTableColumns.transaction_type).should('contain', 'Joint Fundraising Transfer');
          cy.get('td').eq(TransactionTableColumns.memo_code).should('not.contain', 'Y');
        });

      cy.get('tbody tr')
        .eq(1)
        .within(() => {
          cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
          cy.get('td')
            .eq(TransactionTableColumns.transaction_type)
            .should('contain', 'Partnership Receipt Joint Fundraising Transfer Memo');
          cy.get('td').eq(TransactionTableColumns.memo_code).should('contain', 'Y');
        });

      cy.get('tbody tr')
        .eq(2)
        .within(() => {
          cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
          cy.get('td')
            .eq(TransactionTableColumns.transaction_type)
            .should('contain', 'Partnership Attribution Joint Fundraising Transfer Memo');
          cy.get('td').eq(TransactionTableColumns.memo_code).should('contain', 'Y');
          cy.get('td').eq(TransactionTableColumns.amount).should('contain', '$300.00');
          cy.get('td').eq(TransactionTableColumns.transaction_type).should('not.contain', 'Unitemized');
        });

      cy.get('tbody tr')
        .eq(3)
        .within(() => {
          cy.get('td').eq(TransactionTableColumns.line_number).should('contain', '12');
          cy.get('td')
            .eq(TransactionTableColumns.transaction_type)
            .should('contain', 'Partnership Attribution Joint Fundraising Transfer Memo');
          cy.get('td').eq(TransactionTableColumns.memo_code).should('contain', 'Y');
          cy.get('td').eq(TransactionTableColumns.amount).should('contain', '$100.00');
          cy.get('td').eq(TransactionTableColumns.transaction_type).should('contain', 'Unitemized');
        });

      // Verify neither Partnership Receipt JF Transfer Memo nor Partnership Attribution JF Transfer Memo can be reattributed
      TransactionListPage.assertTransactionActionDoesNotExist(
        'Partnership Receipt Joint Fundraising Transfer Memo',
        'Reattribute',
      );
      TransactionListPage.assertTransactionActionDoesNotExist(
        'Partnership Attribution Joint Fundraising Transfer Memo',
        'Reattribute',
      );

      // Verify Tier 2 purpose description updated to "See Partnership Attribution(s) below"
      cy.get('tbody tr').eq(1).as('tier2Row');
      PageUtils.clickLink('Partnership Receipt Joint Fundraising Transfer Memo', '@tier2Row');
      cy.get('#purpose_description').should('have.value', 'See Partnership Attribution(s) below');
      TransactionDetailPage.clickCancel();
      PageUtils.urlCheck('/list');

      // Verify Tier 3 purpose description preserved and election info read-only on edit
      cy.get('tbody tr').eq(2).as('tier3Row');
      PageUtils.clickLink('Partnership Attribution Joint Fundraising Transfer Memo', '@tier3Row');
      cy.get('#purpose_description').should('have.value', `JF Memo: ${result.committee.name} (Partnership Attribution)`);
      cy.get('#electionYear').should('be.disabled').and('have.value', currentYear.toString());
      cy.get('#election_other_description').should('be.disabled');
    });
  });
});
