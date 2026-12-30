import { COMMITTEE } from 'app/shared/utils/transaction-type-properties';
import { SchBTransaction, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { ControlType } from '../transaction-navigation-controls.model';
import { TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES } from './TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES.model';

describe('TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES', () => {
  let transactionType: TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES;

  beforeEach(() => {
    transactionType = new TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES();
  });

  it('creates a Schedule B transaction with committee contact and required fields', () => {
    const transaction: SchBTransaction = transactionType.getNewTransaction();

    expect(transaction.transaction_type_identifier).toBe(
      ScheduleBTransactionTypes.TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES,
    );
    expect(transactionType.scheduleId).toBe('B');
    expect(transactionType.contactTypeOptions).toEqual(COMMITTEE);
    expect(transactionType.formFields).toContain('category_code');
    expect(transactionType.formFields).toContain('election_code');
    expect(transactionType.formFields).toContain('election_other_description');
  });

  it('supports save, save and add another, and clone controls', () => {
    expect(transactionType.isCloneableTransactionType).toBe(true);
    const transaction = transactionType.getNewTransaction();
    const controls = transaction.transactionType.getNavigationControls(transaction);
    const continueControls = controls?.getNavigationControls('continue', transaction);

    expect(continueControls).toHaveLength(1);
    expect(continueControls?.[0].controlType).toBe(ControlType.SPLITBUTTON);
  });
});
