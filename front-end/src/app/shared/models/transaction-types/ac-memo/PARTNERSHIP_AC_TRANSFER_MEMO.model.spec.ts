import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../../scha-transaction.model';

describe('PARTNERSHIP_AC_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO,
      ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).contributor_organization_name = 'Test Org';
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO);
  });

  it('#generatePurposeDescription() should generate default threshold string when no itemized children', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('Partnership attributions do not meet itemization threshold');
  });

  it('#generatePurposeDescription() should generate see below string when itemized children exist', () => {
    const child = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
    ) as SchATransaction;
    child.itemized = true;
    transaction.children = [child];

    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('See Partnership Attribution(s) below');
  });

  it('#isReattributable should return false', () => {
    expect(transaction.transactionType?.isReattributable).toBe(false);
  });

  it('#hasElectionInformation() should return true for F3 and false for F3X', () => {
    expect(transaction.transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transaction.transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('should configure PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO as sub-transaction', () => {
    expect(transaction.transactionType.subTransactionConfig).toEqual([
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
    ]);
  });

  it('should not inherit election fields from parent Authorized Committee Transfer', () => {
    expect(transaction.transactionType.inheritedFields).toBeUndefined();
  });
});
