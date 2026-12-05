import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';

describe('UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).contributor_organization_name = 'Test Org';
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(
      ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO,
    );
  });

  it('#generatePurposeDescription() should return appropriate retval', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe(`JF Memo: Test Org`);
  });

  it('#hasElectionInformation() should return true always', () => {
    const f3Result = transaction.transactionType.hasElectionInformation(ReportTypes.F3);
    expect(f3Result).toBe(true);
    const f3xResult = transaction.transactionType.hasElectionInformation(ReportTypes.F3X);
    expect(f3xResult).toBe(true);
  });
});
