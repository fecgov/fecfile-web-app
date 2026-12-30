import { REFUND_TRIBAL_CONTRIBUTION } from './REFUND_TRIBAL_CONTRIBUTION.model';
import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { ReportTypes } from '../reports/report.model';
import { AggregationGroups } from '../transaction.model';
import { ORGANIZATION } from 'app/shared/utils/transaction-type-properties';

describe('REFUND_TRIBAL_CONTRIBUTION', () => {
  let transactionType: REFUND_TRIBAL_CONTRIBUTION;

  beforeEach(() => {
    transactionType = new REFUND_TRIBAL_CONTRIBUTION();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('B');
    expect(transactionType.contactTypeOptions).toEqual(ORGANIZATION);
    expect(transactionType.isRefund).toBe(true);
    expect(transactionType.isCloneableTransactionType).toBe(true);
    expect(transactionType.showAggregate).toBe(false);
    expect(transactionType.generatePurposeDescription).toBeUndefined();
  });

  it('#factory() should return a SchBTransaction', () => {
    const txn: SchBTransaction = transactionType.getNewTransaction();
    expect(txn.transaction_type_identifier).toBe(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION);
    expect(txn.aggregation_group).toBe(AggregationGroups.GENERAL);
  });

  it('should have election information for Form 3 only', () => {
    expect(transactionType.formFields).toContain('election_code');
    expect(transactionType.formFields).toContain('election_other_description');
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });
});
