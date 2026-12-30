import { LabelUtils } from 'app/shared/utils/label.utils';
import {
  ADDRESS_FIELDS,
  AGGREGATE,
  CANDIDATE_FIELDS,
  CANDIDATE_OFFICE_FIELDS,
  COMMON_FIELDS,
  ELECTION_FIELDS,
  EMPLOYEE_INFO_FIELDS,
} from 'app/shared/utils/transaction-type-properties';
import { schema } from 'fecfile-validate/fecfile_validate_js/dist/IN_KIND_CONTRIBUTION_FROM_CANDIDATE';
import { ContactTypes } from '../contact.model';
import { ReportTypes } from '../reports/report.model';
import { SchATransaction, ScheduleATransactionTypeLabels, ScheduleATransactionTypes } from '../scha-transaction.model';
import { AggregationGroups } from '../transaction.model';
import { ScheduleBTransactionTypes } from '../schb-transaction.model';
import { IN_KIND } from './common-types/IN_KIND.model';

export class IN_KIND_CONTRIBUTION_FROM_CANDIDATE extends IN_KIND {
  override purposeDescriptionPrefix = 'Candidate In-kind: ';
  override formFields = [
    ...COMMON_FIELDS,
    ...ADDRESS_FIELDS,
    ...AGGREGATE,
    ...CANDIDATE_FIELDS,
    ...CANDIDATE_OFFICE_FIELDS,
    ...ELECTION_FIELDS,
    ...EMPLOYEE_INFO_FIELDS,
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
      employer: 'employer',
      occupation: 'occupation',
      street_1: 'street_1',
      street_2: 'street_2',
      city: 'city',
      state: 'state',
      zip: 'zip',
    },
  };
  override title = LabelUtils.get(
    ScheduleATransactionTypeLabels,
    ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE,
  );
  override schema = schema;
  override dependentChildTransactionTypes = [ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE];

  override get isRedesignatable(): boolean {
    return false;
  }

  override hasElectionInformation(reportType: ReportTypes): boolean {
    return reportType === ReportTypes.F3;
  }

  getNewTransaction() {
    return SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE,
      aggregation_group: AggregationGroups.GENERAL,
    });
  }
}
