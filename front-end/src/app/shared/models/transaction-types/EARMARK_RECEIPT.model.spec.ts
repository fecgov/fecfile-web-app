import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';
import { ContactTypes } from '../contact.model';
import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../reports/report.model';

describe('EARMARK_RECEIPT', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(ScheduleATransactionTypes.EARMARK_RECEIPT) as SchATransaction;
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('should use the conduit-specific date label', () => {
    expect(transaction.transactionType?.dateLabel).toBe(
      'DATE RECEIVED FROM<br><span class="date-label-nowrap">CONTRIBUTOR BY CONDUIT</span>',
    );
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.EARMARK_RECEIPT);
  });

  it('should be available for Individual contacts and include election information for Form 3', () => {
    expect(transaction.transactionType?.contactTypeOptions).toEqual([ContactTypes.INDIVIDUAL]);
    expect(transaction.transactionType?.formFields).toContain('election_code');
    expect(transaction.transactionType?.formFields).toContain('election_other_description');
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('#generatePurposeDescription() should generate empty string', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('');
  });

  it('#generatePurposeDescription() should reflect child', () => {
    const childTransaction = getTestTransactionByType(ScheduleATransactionTypes.EARMARK_MEMO) as SchATransaction;
    childTransaction.entity_type = ContactTypes.INDIVIDUAL;
    childTransaction.contributor_first_name = 'Joe';
    childTransaction.contributor_last_name = 'Smith';
    transaction.children = [childTransaction];

    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('Earmarked through Joe Smith');
  });
});
