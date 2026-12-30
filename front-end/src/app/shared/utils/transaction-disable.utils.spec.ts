import { ReportTypes } from 'app/shared/models/reports/report.model';
import { ScheduleATransactionTypes } from 'app/shared/models/scha-transaction.model';
import { ScheduleBTransactionTypes } from 'app/shared/models/schb-transaction.model';
import { isTransactionTypeDisabledForReport } from './transaction-disable.utils';

describe('transaction disable utils', () => {
  it('does not disable transactions missing from the disabled list', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.PARTY_RECEIPT)).toBe(false);
  });

  it('does not disable in-kind receipts for Form 3', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.IN_KIND_RECEIPT)).toBe(false);
  });

  it('does not disable returned or bounced individual receipts for Form 3', () => {
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.RETURNED_BOUNCED_RECEIPT_INDIVIDUAL),
    ).toBe(false);
  });

  it('does not disable candidate contributions for Form 3', () => {
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.CONTRIBUTION_FROM_CANDIDATE),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE),
    ).toBe(false);
  });

  it('does not disable PAC earmark receipts for Form 3', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.PAC_EARMARK_RECEIPT)).toBe(
      false,
    );
  });

  it('does not disable earmark receipts for Form 3', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.EARMARK_RECEIPT)).toBe(false);
  });

  it('does not disable individual authorized committee transfer memos for Form 3', () => {
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO),
    ).toBe(false);
  });

  it('does not disable transactions for report types missing from the disabled list', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3X, ScheduleATransactionTypes.INDIVIDUAL_RECEIPT)).toBe(
      false,
    );
  });

  it('does not disable partnership AC transfer memos for Form 3', () => {
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(
        ReportTypes.F3,
        ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
      ),
    ).toBe(false);
  });

  it('does not disable PARTY_AC_TRANSFER_MEMO and PAC_AC_TRANSFER_MEMO for Form 3', () => {
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.PARTY_AC_TRANSFER_MEMO)).toBe(
      false,
    );
    expect(isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleATransactionTypes.PAC_AC_TRANSFER_MEMO)).toBe(
      false,
    );
  });

  it('does not disable REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION and VOID for Form 3', () => {
    expect(
      isTransactionTypeDisabledForReport(
        ReportTypes.F3,
        ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION,
      ),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(
        ReportTypes.F3,
        ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID,
      ),
    ).toBe(false);
  });

  it('does not disable REFUND_TRIBAL_CONTRIBUTION and VOID for Form 3 or Form 3X', () => {
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3, ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3X, ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION),
    ).toBe(false);
    expect(
      isTransactionTypeDisabledForReport(ReportTypes.F3X, ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID),
    ).toBe(false);
  });
});
