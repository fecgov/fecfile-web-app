import { INDIVIDUAL } from 'app/shared/utils/transaction-type-properties';
import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import { INDIVIDUAL_AC_TRANSFER_MEMO } from './INDIVIDUAL_AC_TRANSFER_MEMO.model';
import { ScheduleATransactionTypes } from '../../scha-transaction.model';

describe('INDIVIDUAL_AC_TRANSFER_MEMO', () => {
  let transactionType: INDIVIDUAL_AC_TRANSFER_MEMO;

  beforeEach(() => {
    transactionType = getTestTransactionByType(
      ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO,
      ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
    ).transactionType as INDIVIDUAL_AC_TRANSFER_MEMO;
  });

  it('uses an individual contact and includes election information', () => {
    expect(transactionType.contactTypeOptions).toEqual(INDIVIDUAL);
    expect(transactionType.formFields).toContain('election_code');
    expect(transactionType.formFields).toContain('election_other_description');
  });

  it('is not reattributable', () => {
    expect(transactionType.isReattributable).toBe(false);
  });

  it('creates a new Schedule A memo transaction', () => {
    const transaction = transactionType.getNewTransaction();
    expect(transaction.transaction_type_identifier).toBe(ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO);
  });
});
