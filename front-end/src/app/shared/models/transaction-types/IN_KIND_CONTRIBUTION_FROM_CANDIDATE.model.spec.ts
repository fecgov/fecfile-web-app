import { ReportTypes } from '../reports/report.model';
import { ContactTypes } from '../contact.model';
import { ScheduleATransactionTypes } from '../scha-transaction.model';
import { ScheduleBTransactionTypes } from '../schb-transaction.model';
import { IN_KIND_CONTRIBUTION_FROM_CANDIDATE } from './IN_KIND_CONTRIBUTION_FROM_CANDIDATE.model';

describe('IN_KIND_CONTRIBUTION_FROM_CANDIDATE', () => {
  const transactionType = new IN_KIND_CONTRIBUTION_FROM_CANDIDATE();

  it('creates a non-reattributable candidate receipt and associated out transaction', () => {
    const transaction = transactionType.getNewTransaction();

    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE);
    expect(transactionType.contactTypeOptions).toEqual([ContactTypes.CANDIDATE]);
    expect(transactionType.dependentChildTransactionTypes).toContain(
      ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
    );
    expect(transactionType.isReattributable).toBe(false);
    expect(transactionType.isRedesignatable).toBe(false);
  });

  it('shows candidate and election fields on Form 3 only', () => {
    expect(transactionType.formFields).toContain('candidate_fec_id');
    expect(transactionType.formFields).toContain('candidate_office');
    expect(transactionType.formFields).toContain('election_code');
    expect(transactionType.formFields).toContain('election_other_description');
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('uses the candidate in-kind purpose prefix', () => {
    expect(transactionType.purposeDescriptionPrefix).toBe('Candidate In-kind: ');
  });
});
