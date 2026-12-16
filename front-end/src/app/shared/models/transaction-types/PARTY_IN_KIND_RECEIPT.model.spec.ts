import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';
import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';

describe('PARTY_IN_KIND_RECEIPT', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(ScheduleATransactionTypes.PARTY_IN_KIND_RECEIPT) as SchATransaction;
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.PARTY_IN_KIND_RECEIPT);
  });

  it('#hasElectionInformation() should return true for F3 report type', () => {
    const result = transaction.transactionType.hasElectionInformation(ReportTypes.F3);
    expect(result).toBe(true);
  });

  it('#hasElectionInformation() should return false for F3X', () => {
    const result = transaction.transactionType.hasElectionInformation(ReportTypes.F3X);
    expect(result).toBe(false);
  });
});
