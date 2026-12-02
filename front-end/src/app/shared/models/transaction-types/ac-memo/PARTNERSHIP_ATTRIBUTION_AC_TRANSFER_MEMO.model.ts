import { LabelUtils } from 'app/shared/utils/label.utils';
import { ELECTION_FIELDS, INDIVIDUAL, INDIVIDUAL_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO';
import { shortenClause } from '../../clause';
import {
  SchATransaction,
  ScheduleATransactionTypeLabels,
  ScheduleATransactionTypes,
} from '../../scha-transaction.model';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { AggregationGroups } from '../../transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';

export class PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  override formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = INDIVIDUAL;
  title = LabelUtils.get(
    ScheduleATransactionTypeLabels,
    ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
  );
  override schema = schema;
  override inheritedFields = ELECTION_FIELDS as TemplateMapKeyType[];

  override generatePurposeDescription(transaction: SchATransaction): string {
    const grandparent = transaction.parent_transaction?.parent_transaction as SchATransaction | undefined;
    const committeeName = grandparent?.contributor_organization_name ?? grandparent?.contact_1?.name;
    if (!committeeName && transaction.contribution_purpose_descrip) {
      return transaction.contribution_purpose_descrip;
    }
    const committeeClause = `Authorized Committee Memo: ${committeeName ?? ''}`;
    const parenthetical = ' (Partnership Attribution)';
    return shortenClause(committeeClause, parenthetical);
  }

  override getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
      aggregation_group: AggregationGroups.GENERAL,
      memo_code: true,
    });
  }
}
