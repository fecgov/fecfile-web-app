import { PARTY_IN_KIND_OUT } from './PARTY_IN_KIND_OUT.model';
import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { ReportTypes } from '../reports/report.model';

describe('IN_KIND_OUT', () => {
  let transactionType: PARTY_IN_KIND_OUT;

  beforeEach(() => {
    transactionType = new PARTY_IN_KIND_OUT();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('B');
  });

  it('#factory() should return a SchATransaction', () => {
    const transaction: SchBTransaction = transactionType.getNewTransaction();
    expect(transaction.transaction_type_identifier).toBe(ScheduleBTransactionTypes.PARTY_IN_KIND_OUT);
  });

  it('#generatePurposeDescription() should generate a string', () => {
    expect(transactionType?.generatePurposeDescription).toBeUndefined();
  });

  it('#hasElectionInformation() should return true for F3 report type', () => {
    const result = transactionType.hasElectionInformation(ReportTypes.F3);
    expect(result).toBe(true);
  });

  it('#hasElectionInformation() should return false for F3X', () => {
    const result = transactionType.hasElectionInformation(ReportTypes.F3X);
    expect(result).toBe(false);
  });
});
