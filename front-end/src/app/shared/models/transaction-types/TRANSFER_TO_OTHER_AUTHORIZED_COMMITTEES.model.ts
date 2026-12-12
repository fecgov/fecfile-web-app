import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES';
import { SchBTransactionType } from '../schb-transaction-type.model';
import { SchBTransaction, ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes } from '../schb-transaction.model';

import { COMMITTEE, COMMITTEE_B_FORM_FIELDS, ELECTION_FIELDS } from 'app/shared/utils/transaction-type-properties';

export class TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES extends SchBTransactionType {
  formFields = [...COMMITTEE_B_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = COMMITTEE;
  title = LabelUtils.get(
    ScheduleBTransactionTypeLabels,
    ScheduleBTransactionTypes.TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES,
  );
  schema = schema;

  override isCloneableTransactionType = true;

  getNewTransaction() {
    return SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES,
    });
  }
}
