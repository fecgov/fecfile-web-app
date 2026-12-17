import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';

describe('PARTNERSHIP_INDIVIDUAL_JF_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).parent_transaction = getTestTransactionByType(
      ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER,
    );
    (
      (transaction.parent_transaction as SchATransaction).parent_transaction as SchATransaction
    ).contributor_organization_name = 'Test Org';
  });

  it('should create an instance', () => {
    expect(transaction.transactionType).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
    );
  });

  it('should have election information for F3 only and inherit election fields from parent', () => {
    expect(transaction.transactionType?.formFields).toContain('election_code');
    expect(transaction.transactionType?.formFields).toContain('election_other_description');
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3X)).toBe(false);
    expect(transaction.transactionType?.getInheritedFields(transaction)).toEqual([
      'election_code',
      'election_other_description',
    ]);
  });

  it('#isReattributable should return false', () => {
    expect(transaction.transactionType?.isReattributable).toBe(false);
  });

  it('#generatePurposeDescription() should return appropriate retval', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe(`JF Memo: Test Org (Partnership Attribution)`);
  });

  it('#generatePurposeDescription() should preserve saved description when grandparent is missing on edit', () => {
    (transaction.parent_transaction as SchATransaction).parent_transaction = undefined;
    transaction.contribution_purpose_descrip = 'JF Memo: Saved Org (Partnership Attribution)';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('JF Memo: Saved Org (Partnership Attribution)');
  });

  it('#generatePurposeDescription() should shrink long description', () => {
    (
      (transaction.parent_transaction as SchATransaction).parent_transaction as SchATransaction
    ).contributor_organization_name = 'Super Duper Hyper Very Really Long Committee Name That Needs to Shrink';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe(
      'JF Memo: Super Duper Hyper Very Really Long Committee Name That Needs t... (Partnership Attribution)',
    );
  });
});
