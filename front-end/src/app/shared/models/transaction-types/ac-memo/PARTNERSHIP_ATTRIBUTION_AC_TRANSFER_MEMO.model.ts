import { SchATransaction, ScheduleATransactionTypes } from '../../scha-transaction.model';
import { AuthorizedCommitteeMemo } from './authorized-committee-memo.model';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO';
import { ELECTION_FIELDS, INDIVIDUAL, INDIVIDUAL_FORM_FIELDS } from 'app/shared/utils/transaction-type-properties';
import { shortenClause } from '../../clause';
import { TemplateMapKeyType } from '../../transaction-type.model';
import { AggregationGroups } from '../../transaction.model';

export class PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO extends AuthorizedCommitteeMemo {
  transactionTypeIdentifier = ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO;
  override formFields = [...INDIVIDUAL_FORM_FIELDS, ...ELECTION_FIELDS];
  override contactTypeOptions = INDIVIDUAL;
  override inheritedFields = ELECTION_FIELDS as TemplateMapKeyType[];
  override schema = schema;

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
}
