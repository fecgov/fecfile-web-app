import { LabelUtils } from 'app/shared/utils/label.utils';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/LOAN_REPAYMENT_RECEIVED';
import { SchATransactionType } from '../scha-transaction-type.model';
import { SchATransaction, ScheduleATransactionTypeLabels, ScheduleATransactionTypes } from '../scha-transaction.model';

import { AggregationGroups } from '../transaction.model';
import {
  ADDRESS_FIELDS,
  COM_FIELDS,
  COMMITTEE,
  ORGANIZATION_FORM_FIELDS,
} from 'app/shared/utils/transaction-type-properties';
import { TemplateMapKeyType } from '../transaction-type.model';

export class LOAN_REPAYMENT_RECEIVED extends SchATransactionType {
  formFields = ORGANIZATION_FORM_FIELDS;
  contactTypeOptions = COMMITTEE;
  title = LabelUtils.get(ScheduleATransactionTypeLabels, ScheduleATransactionTypes.LOAN_REPAYMENT_RECEIVED);
  schema = schema;
  override useParentContact = true;

  override inheritedFields = [...COM_FIELDS, ...ADDRESS_FIELDS] as TemplateMapKeyType[];

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.LOAN_REPAYMENT_RECEIVED,
      aggregation_group: AggregationGroups.LINE_14,
    });
  }

  override generatePurposeDescription(): string {
    return 'Loan Repayment';
  }
}
