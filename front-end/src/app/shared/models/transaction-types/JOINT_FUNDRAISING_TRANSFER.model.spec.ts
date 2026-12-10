import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from '../scha-transaction.model';
import { JOINT_FUNDRAISING_TRANSFER } from './JOINT_FUNDRAISING_TRANSFER.model';

describe('JOINT_FUNDRAISING_TRANSFER', () => {
  let transactionType: JOINT_FUNDRAISING_TRANSFER;

  beforeEach(() => {
    transactionType = new JOINT_FUNDRAISING_TRANSFER();
  });

  it('should create an instance', () => {
    expect(transactionType).toBeTruthy();
    expect(transactionType.scheduleId).toBe('A');
  });

  it('#factory() should return a SchATransaction', () => {
    const txn: SchATransaction = transactionType.getNewTransaction();
    expect(txn.transaction_type_identifier).toBe(ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER);
  });

  it('#generatePurposeDescription() should return constant', () => {
    const descrip = transactionType.generatePurposeDescription();
    expect(descrip).toBe('Transfer of Joint Fundraising Proceeds');
  });

  it('#subTransactionConfig() should NOT include UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO for F3X report type', () => {
    const result = transactionType.subTransactionConfig(ReportTypes.F3X).subTransactionTypes;
    expect(result).not.toContain(ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO);
  });

  it('#subTransactionConfig() should include UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO for F3 report type', () => {
    const result = transactionType.subTransactionConfig(ReportTypes.F3).subTransactionTypes;
    expect(result).toContain(ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_JF_TRANSFER_MEMO);
  });
});
