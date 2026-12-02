import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../../scha-transaction.model';

describe('PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
      ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).parent_transaction = getTestTransactionByType(
      ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
    );
    (
      (transaction.parent_transaction as SchATransaction).parent_transaction as SchATransaction
    ).contributor_organization_name = 'Test Committee';
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
    );
  });

  it('#generatePurposeDescription() should generate a string with grandparent committee name', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('Authorized Committee Memo: Test Committee (Partnership Attribution)');
  });

  it('#generatePurposeDescription() should shrink long grandparent committee name to <= 100 chars', () => {
    (
      (transaction.parent_transaction as SchATransaction).parent_transaction as SchATransaction
    ).contributor_organization_name = 'Super Duper Hyper Very Really Long Committee Name That Needs to Shrink';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe(
      'Authorized Committee Memo: Super Duper Hyper Very Really Long Committee... (Partnership Attribution)',
    );
    expect(descrip?.length).toBeLessThanOrEqual(100);
  });

  it('#generatePurposeDescription() should preserve existing description when grandparent is not loaded on edit', () => {
    (transaction.parent_transaction as SchATransaction).parent_transaction = undefined;
    transaction.contribution_purpose_descrip = 'Authorized Committee Memo: Saved Committee (Partnership Attribution)';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('Authorized Committee Memo: Saved Committee (Partnership Attribution)');
  });

  it('#isReattributable should return false', () => {
    expect(transaction.transactionType?.isReattributable).toBe(false);
  });

  it('#hasElectionInformation() should return true for F3 and false for F3X', () => {
    expect(transaction.transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transaction.transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('should inherit election fields from parent Partnership AC Transfer Memo', () => {
    expect(transaction.transactionType.inheritedFields).toEqual(['election_code', 'election_other_description']);
  });
});
