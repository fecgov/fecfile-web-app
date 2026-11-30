import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { SchATransaction, ScheduleATransactionTypes } from '../../scha-transaction.model';
import { ReportTypes } from '../../reports/report.model';

describe('PARTY_AC_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO,
      ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).contributor_organization_name = 'Test Committee';
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO);
  });

  it('#generatePurposeDescription() should generate a string with parent committee name', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('Authorized Committee Memo: Test Committee');
  });

  it('#isReattributable should return false', () => {
    expect(transaction.transactionType?.isReattributable).toBe(false);
  });

  it('#hasElectionInformation() should return true for F3 report type', () => {
    const result = transaction.transactionType.hasElectionInformation(ReportTypes.F3);
    expect(result).toBe(true);
  });

  it('#hasElectionInformation() should return false for F3X report type', () => {
    const result = transaction.transactionType.hasElectionInformation(ReportTypes.F3X);
    expect(result).toBe(false);
  });
});
