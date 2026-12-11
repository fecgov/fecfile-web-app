import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';

describe('PARTNERSHIP_JF_TRANSFER_MEMO', () => {
  let transaction: SchATransaction;

  beforeEach(() => {
    transaction = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
      ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER,
    ) as SchATransaction;
    (transaction.parent_transaction as SchATransaction).contributor_organization_name = 'Test Org';
  });

  it('should create an instance', () => {
    expect(transaction).toBeTruthy();
    expect(transaction.transactionType?.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
  });

  it('should have election information for F3 only and not inherit election fields', () => {
    expect(transaction.transactionType?.formFields).toContain('election_code');
    expect(transaction.transactionType?.formFields).toContain('election_other_description');
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transaction.transactionType?.hasElectionInformation(ReportTypes.F3X)).toBe(false);
    expect(transaction.transactionType?.getInheritedFields(transaction)).toBeUndefined();
  });

  it('#isReattributable should return false', () => {
    expect(transaction.transactionType?.isReattributable).toBe(false);
  });

  it('#generatePurposeDescription() should generate a string', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('JF Memo: Test Org (Partnership attributions do not meet itemization threshold)');
  });

  it('#generatePurposeDescription() should omit JF Memo prefix on Form 3', () => {
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction, ReportTypes.F3);
    expect(descrip).toBe('Partnership attributions do not meet itemization threshold.');

    const child = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
    ) as SchATransaction;
    child.itemized = true;
    transaction.children = [child];
    const withChildren = transaction.transactionType?.generatePurposeDescription?.(transaction, ReportTypes.F3);
    expect(withChildren).toBe('See Partnership Attribution(s) below');
  });

  it('#generatePurposeDescription() should indicate itemized attributions when present', () => {
    const child = getTestTransactionByType(
      ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
    ) as SchATransaction;
    child.itemized = true;
    transaction.children = [child];
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('JF Memo: Test Org (See Partnership Attribution(s) below)');
  });

  it('#generatePurposeDescription() should preserve saved description when parent name is missing on edit', () => {
    transaction.parent_transaction = undefined;
    transaction.contribution_purpose_descrip = 'JF Memo: Saved Org (See Partnership Attribution(s) below)';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe('JF Memo: Saved Org (See Partnership Attribution(s) below)');
  });

  it('#generatePurposeDescription() should shrink long description', () => {
    (transaction.parent_transaction as SchATransaction).contributor_organization_name =
      'Super Duper Long Committee Name That Needs to Shrink';
    const descrip = transaction.transactionType?.generatePurposeDescription?.(transaction);
    expect(descrip).toBe(
      'JF Memo: Super Duper Long Committee ... (Partnership attributions do not meet itemization threshold)',
    );
  });
});
