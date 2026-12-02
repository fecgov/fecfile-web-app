import { ELECTION_FIELDS, INDIVIDUAL, INDIVIDUAL_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/INDIVIDUAL_AC_TRANSFER_MEMO';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { CHILD_CONTROLS } from '../../transaction-navigation-controls.model';
import { AggregationGroups } from '../../transaction.model';
import { SCHEDULE_A_MEMO } from '../common-types/SCHEDULE_A_MEMO.model';

export class INDIVIDUAL_AC_TRANSFER_MEMO extends SCHEDULE_A_MEMO {
  formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  contactTypeOptions = INDIVIDUAL;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO);
  schema = schema;
  override shortName = 'Individual';
  override _navigationControls = CHILD_CONTROLS;

  override get isReattributable(): boolean {
    return false;
  }

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
