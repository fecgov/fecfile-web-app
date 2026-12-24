import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID } from './REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID.model';
import { ReportTypes } from '../reports/report.model';
import { AggregationGroups } from '../transaction.model';
import { ORGANIZATION } from 'app/shared/utils/transaction-type-properties';

describe('REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID', () => {
  let transactionType: REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID;

  beforeEach(() => {
    transactionType = new REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('B');
    expect(transactionType.contactTypeOptions).toEqual(ORGANIZATION);
    expect(transactionType.isRefund).toBe(true);
    expect(transactionType.negativeAmountValueOnly).toBe(true);
    expect(transactionType.isCloneableTransactionType).toBe(true);
    expect(transactionType.showAggregate).toBe(false);
  });

  it('#factory() should return a SchBTransaction', () => {
    const txn: SchBTransaction = transactionType.getNewTransaction();
    expect(txn.transaction_type_identifier).toBe(
      ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID,
    );
    expect(txn.aggregation_group).toBe(AggregationGroups.GENERAL);
  });

  it('should have election information for Form 3 only', () => {
    expect(transactionType.formFields).toContain('election_code');
    expect(transactionType.formFields).toContain('election_other_description');
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });

  it('#generatePurposeDescription() should return Void', () => {
    expect(transactionType.generatePurposeDescription()).toBe('Void');
  });
});
