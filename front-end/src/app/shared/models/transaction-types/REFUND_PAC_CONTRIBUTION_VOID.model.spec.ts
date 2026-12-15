import { ReportTypes } from '../reports/report.model';
import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { REFUND_PAC_CONTRIBUTION_VOID } from './REFUND_PAC_CONTRIBUTION_VOID.model';
import { PurposeDescriptionLabelSuffix } from '../transaction-type.model';

describe('REFUND_PAC_CONTRIBUTION_VOID', () => {
  let transactionType: REFUND_PAC_CONTRIBUTION_VOID;

  beforeEach(() => {
    transactionType = new REFUND_PAC_CONTRIBUTION_VOID();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('B');
    expect(transactionType.isRefund).toBe(true);
    expect(transactionType.showAggregate).toBe(false);
    expect(transactionType.negativeAmountValueOnly).toBe(true);
    expect(transactionType.isCloneableTransactionType).toBe(true);
  });

  it('#factory() should return a SchBTransaction', () => {
    const txn: SchBTransaction = transactionType.getNewTransaction();
    expect(txn.transaction_type_identifier).toBe(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID);
  });

  it('#generatePurposeDescription() should return Void for F3 only and empty string for F3X', () => {
    const txn = transactionType.getNewTransaction();
    expect(transactionType.hasSystemGeneratedPurposeDescription(ReportTypes.F3)).toBe(true);
    expect(transactionType.generatePurposeDescription(txn, ReportTypes.F3)).toBe('Void');
    expect(transactionType.generatePurposeDescriptionWrapper(txn, ReportTypes.F3)).toBe('Void');
    expect(transactionType.generatePurposeDescriptionLabel(ReportTypes.F3)).toBe(
      PurposeDescriptionLabelSuffix.SYSTEM_GENERATED,
    );

    expect(transactionType.hasSystemGeneratedPurposeDescription(ReportTypes.F3X)).toBe(false);
    expect(transactionType.generatePurposeDescription(txn, ReportTypes.F3X)).toBe('');
    expect(transactionType.generatePurposeDescriptionWrapper(txn, ReportTypes.F3X)).toBe('');
    expect(transactionType.generatePurposeDescriptionLabel(ReportTypes.F3X)).toBe(
      PurposeDescriptionLabelSuffix.OPTIONAL,
    );
  });

  it('#hasElectionInformation() should return true only for F3', () => {
    expect(transactionType.hasElectionInformation(ReportTypes.F3)).toBe(true);
    expect(transactionType.hasElectionInformation(ReportTypes.F3X)).toBe(false);
  });
});
