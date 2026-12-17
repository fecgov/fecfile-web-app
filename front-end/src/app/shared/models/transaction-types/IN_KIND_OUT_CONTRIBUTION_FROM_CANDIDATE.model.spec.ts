import { ReportTypes } from '../reports/report.model';
import { ContactTypes } from '../contact.model';
import { ScheduleBTransactionTypes } from '../schb-transaction.model';
import { IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE } from './IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE.model';
import { SchATransaction } from '../scha-transaction.model';
import { SchBTransaction } from '../schb-transaction.model';

describe('IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE', () => {
  const transactionType = new IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE();

  it('creates a non-reattributable candidate out transaction', () => {
    const transaction = transactionType.getNewTransaction();

    expect(transaction.transaction_type_identifier).toBe(
      ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
    );
    expect(transactionType.contactTypeOptions).toEqual([ContactTypes.CANDIDATE]);
    expect(transactionType.isReattributable).toBe(false);
    expect(transactionType.isRedesignatable).toBe(false);
  });

  it('inherits candidate and election information on Form 3', () => {
    expect(transactionType.formFields).toContain('candidate_fec_id');
    expect(transactionType.formFields).toContain('candidate_office');
    expect(transactionType.inheritedFields).toContain('candidate_fec_id');
    expect(transactionType.inheritedFields).toContain('candidate_office');
    expect(transactionType.inheritedFields).toContain('candidate_state');
    expect(transactionType.inheritedFields).toContain('candidate_district');
    expect(transactionType.inheritedFields).toContain('election_code');
    expect(transactionType.inheritedFields).toContain('election_other_description');
    expect(transactionType.inheritedFields).not.toContain('purpose_description');
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('includes the optional category code field', () => {
    expect(transactionType.formFields).toContain('category_code');
  });

  it('updates the purpose description when the parent purpose changes', () => {
    expect(transactionType.parentTriggerFields).toContain('purpose_description');

    const transaction = SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
      parent_transaction: SchATransaction.fromJSON({}),
    });

    expect(transactionType.generatePurposeDescription(transaction)).toBe(
      'Candidate In-kind: (Memo entries do not meet itemization threshold)',
    );
  });

  it('generates the candidate in-kind purpose description with itemized memo status', () => {
    const parent = SchATransaction.fromJSON({
      contribution_purpose_descrip: 'Candidate In-kind: Dinner event',
      children: [],
    });
    const transaction = SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
      parent_transaction: parent,
      children: [{ itemized: true }],
    });

    expect(transactionType.generatePurposeDescription(transaction)).toBe('Candidate In-kind: Dinner event (See below)');

    transaction.children = [];
    parent.children = [];
    expect(transactionType.generatePurposeDescription(transaction)).toBe(
      'Candidate In-kind: Dinner event (Memo entries do not meet itemization threshold)',
    );

    transaction.itemized = true;
    parent.children = [transaction];
    expect(transactionType.generatePurposeDescription(transaction)).toBe(
      'Candidate In-kind: Dinner event (Memo entries do not meet itemization threshold)',
    );
  });
});
