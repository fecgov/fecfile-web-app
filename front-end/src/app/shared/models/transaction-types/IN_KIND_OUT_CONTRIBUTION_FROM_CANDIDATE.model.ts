import { LabelUtils } from 'app/shared/utils/label.utils';
import {
  ADDRESS_FIELDS,
  CANDIDATE_FIELDS,
  CANDIDATE_OFFICE_FIELDS,
  CATEGORY_CODE,
  COMMON_FIELDS,
  ELECTION_FIELDS,
} from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE';
import { ContactTypes } from '../contact.model';
import { ReportTypes } from '../reports/report.model';
import { AggregationGroups } from '../transaction.model';
import { SchBTransaction, ScheduleBTransactionTypeLabels, ScheduleBTransactionTypes } from '../schb-transaction.model';
import { TemplateMapKeyType } from '../transaction-type.model';
import { IN_KIND_OUT as CommonInKindOut } from './common-types/IN_KIND_OUT.model';
import { SchATransaction } from '../scha-transaction.model';
import { shortenClause } from '../clause';

export class IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE extends CommonInKindOut {
  override formFields = [
    ...COMMON_FIELDS,
    ...ADDRESS_FIELDS,
    ...CANDIDATE_FIELDS,
    ...CANDIDATE_OFFICE_FIELDS,
    ...ELECTION_FIELDS,
    ...CATEGORY_CODE,
  ];
  override contactTypeOptions = [ContactTypes.CANDIDATE];
  override contactConfig = {
    contact_1: {
      candidate_fec_id: 'candidate_id',
      candidate_last_name: 'last_name',
      candidate_first_name: 'first_name',
      candidate_middle_name: 'middle_name',
      candidate_prefix: 'prefix',
      candidate_suffix: 'suffix',
      candidate_office: 'candidate_office',
      candidate_state: 'candidate_state',
      candidate_district: 'candidate_district',
      street_1: 'street_1',
      street_2: 'street_2',
      city: 'city',
      state: 'state',
      zip: 'zip',
    },
  };
  override title = LabelUtils.get(
    ScheduleBTransactionTypeLabels,
    ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
  );
  override schema = schema;
  override inheritedFields = [
    ...ADDRESS_FIELDS,
    ...CANDIDATE_FIELDS,
    ...CANDIDATE_OFFICE_FIELDS,
    'date',
    'amount',
    'memo_code',
    ...ELECTION_FIELDS,
  ] as TemplateMapKeyType[];
  override parentTriggerFields = ['purpose_description'] as TemplateMapKeyType[];

  override get isRedesignatable(): boolean {
    return false;
  }

  override generatePurposeDescription(transaction: SchBTransaction): string {
    const parent = transaction.parent_transaction as SchATransaction | undefined;
    const parentPurpose = parent?.contribution_purpose_descrip ?? '';
    const prefix = 'Candidate In-kind: ';
    const candidateText = parentPurpose.startsWith(prefix) ? parentPurpose.slice(prefix.length) : parentPurpose;
    const clause = candidateText ? `${prefix}${candidateText}` : prefix.trim();
    const hasItemizedChildren = transaction.children?.some((child) => child.itemized === true) ?? false;
    const parenthetical = hasItemizedChildren ? ' (See below)' : ' (Memo entries do not meet itemization threshold)';
    return shortenClause(clause, parenthetical);
  }

  override hasElectionInformation(reportType: ReportTypes): boolean {
    return reportType === ReportTypes.F3;
  }

  getNewTransaction() {
    return SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
      aggregation_group: AggregationGroups.GENERAL_DISBURSEMENT,
    });
  }
}
