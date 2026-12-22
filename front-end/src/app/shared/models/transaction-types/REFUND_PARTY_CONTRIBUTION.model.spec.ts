import { ReportTypes } from '../reports/report.model';
import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { REFUND_PARTY_CONTRIBUTION } from './REFUND_PARTY_CONTRIBUTION.model';
import { PurposeDescriptionLabelSuffix } from '../transaction-type.model';

describe('REFUND_PARTY_CONTRIBUTION', () => {
  let transactionType: REFUND_PARTY_CONTRIBUTION;

  beforeEach(() => {
    transactionType = new REFUND_PARTY_CONTRIBUTION();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('B');
    expect(transactionType.isRefund).toBe(true);
    expect(transactionType.showAggregate).toBe(false);
    expect(transactionType.isCloneableTransactionType).toBe(true);
    expect(transactionType.negativeAmountValueOnly).toBe(false);
  });

  it('#factory() should return a SchBTransaction', () => {
    const txn: SchBTransaction = transactionType.getNewTransaction();
    expect(txn.transaction_type_identifier).toBe(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION);
  });

  it('#generatePurposeDescription() should be undefined and label optional', () => {
    const descrip = transactionType.generatePurposeDescription;
    expect(descrip).toBe(undefined);
    expect(transactionType.hasSystemGeneratedPurposeDescription(ReportTypes.F3)).toBe(false);
    expect(transactionType.generatePurposeDescriptionLabel(ReportTypes.F3)).toBe(
      PurposeDescriptionLabelSuffix.OPTIONAL,
    );
  });

  it('#hasElectionInformation() should return true only for F3', () => {
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });
});
