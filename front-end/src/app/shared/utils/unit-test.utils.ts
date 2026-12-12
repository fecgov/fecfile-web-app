import { DefaultProjectorFn, MemoizedSelector } from '@ngrx/store';
import { SECURITY_CONSENT_VERSION } from 'app/login/security-notice/security-notice.component';
import { initialState as initActiveReport } from 'app/store/active-report.reducer';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { initialState as initNavigationEvent } from 'app/store/navigation-event.reducer';
import { selectNavigationEvent } from 'app/store/navigation-event.selectors';
import { initialState as initUserLoginData } from 'app/store/user-login-data.reducer';
import { selectUserLoginData } from 'app/store/user-login-data.selectors';
import { Form24, Form3, Report } from '../models';
import { CommitteeAccount } from '../models/committee-account.model';
import { CandidateOfficeTypes, Contact, ContactTypes } from '../models/contact.model';
import { MemoText } from '../models/memo-text.model';
import { Form3X } from '../models/reports/form-3x.model';
import { SchATransaction, ScheduleATransactionTypes } from '../models/scha-transaction.model';
import { SchBTransaction, ScheduleBTransactionTypes } from '../models/schb-transaction.model';
import { ScheduleETransactionTypes, SchETransaction } from '../models/sche-transaction.model';
import { TransactionListRecord } from '../models/transaction-list-record.model';
import {
  NavigationAction,
  NavigationDestination,
  NavigationEvent,
} from '../models/transaction-navigation-controls.model';
import { TransactionTemplateMapType } from '../models/transaction-type.model';
import { AggregationGroups, Transaction, TransactionTypes } from '../models/transaction.model';
import { UploadSubmission } from '../models/upload-submission.model';
import { UserLoginData } from '../models/user.model';
import { TransactionTypeUtils } from './transaction-type.utils';
import { ElectionCycle } from 'app/tools/election-cycle/election-cycle.model';

export function testCommitteeAccount(): CommitteeAccount {
  return CommitteeAccount.fromJSON({
    affiliated_committee_name: 'NONE',
    candidate_ids: [],
    city: 'FORT LAUDERDALE',
    committee_id: 'C00601211',
    committee_type: 'O',
    committee_type_full: 'Super PAC (Independent Expenditure-Only)',
    custodian_city: 'FORT LAUDERDALE',
    custodian_name_1: 'JOSH',
    custodian_name_2: 'LAROSE',
    custodian_name_full: 'LAROSE, JOSH',
    custodian_name_middle: undefined,
    custodian_name_prefix: undefined,
    custodian_name_suffix: undefined,
    custodian_name_title: 'PRESIDENT',
    custodian_phone: '8007686650',
    custodian_state: 'FL',
    custodian_street_1: '1900 WEST OAKLAND PARK BLVD.',
    custodian_street_2: '# 9961',
    custodian_zip: '33310',
    cycles: [2016],
    designation: 'U',
    designation_full: 'Unauthorized',
    email: 'USPOLITICALACTIONCOMMITTEES@GMAIL.COM',
    fax: undefined,
    filing_frequency: 'Q',
    first_f1_date: '2016-01-01',
    first_file_date: '2016-01-01',
    form_type: 'F1',
    last_f1_date: '2016-01-01',
    last_file_date: '2016-02-08',
    leadership_pac: undefined,
    lobbyist_registrant_pac: undefined,
    name: 'WORLD CAPITALIST PARADISE',
    organization_type: undefined,
    organization_type_full: undefined,
    party: undefined,
    party_full: undefined,
    party_type: undefined,
    party_type_full: undefined,
    sponsor_candidate_ids: undefined,
    state: 'FL',
    state_full: 'Florida',
    street_1: '1900 WEST OAKLAND PARK BLVD.',
    street_2: '# 9961',
    treasurer_city: 'FORT LAUDERDALE',
    treasurer_name: 'LAROSE, JOSH',
    treasurer_name_1: 'JOSH',
    treasurer_name_2: 'LAROSE',
    treasurer_name_middle: 'Middle',
    treasurer_name_prefix: 'pre',
    treasurer_name_suffix: 'suf',
    treasurer_name_title: 'TREASURER',
    treasurer_phone: '8007686650',
    treasurer_state: 'FL',
    treasurer_street_1: '1900 WEST OAKLAND PARK BLVD.',
    treasurer_street_2: '# 9961',
    treasurer_zip: '33310',
    website: 'WWW.UNITEDSTATESPOLITICALACTIONCOMMITTEESDIRECTORY.COM',
    zip: '33310',
    eligible_report_types: ['F3X', 'F99', 'F1M'],
  });
}

export function testPTY(): CommitteeAccount {
  const committee = testCommitteeAccount();
  committee.isPAC = false;
  committee.isPTY = true;
  return committee;
}

export function testPAC(): CommitteeAccount {
  const committee = testCommitteeAccount();
  committee.isPAC = true;
  committee.isPTY = false;
  return committee;
}

export function testUserLoginData(): UserLoginData {
  return {
    first_name: 'test_first_name',
    last_name: 'test_last_name',
    email: 'test_email@testhost.com',
    security_consent_version: SECURITY_CONSENT_VERSION,
    security_consent_version_at_login: SECURITY_CONSENT_VERSION,
  };
}

export function testCommitteeAdminLoginData(): UserLoginData {
  return {
    ...testUserLoginData(),
    role: 'COMMITTEE_ADMINISTRATOR',
  };
}

export function testActiveReport(): Form3X {
  return Form3X.fromJSON({
    id: '999',
    coverage_from_date: '2022-05-25',
    coverage_through_date: '2022-06-30',
    form_type: 'F3XN',
    report_type: 'F3X',
    report_code: 'Q1',
    report_status: 'In progress',
    report_code_label: 'APRIL 15 QUARTERLY REPORT (Q1)',
    upload_submission: UploadSubmission.fromJSON({}),
    webprint_submission: {
      fec_email: 'test@test.com',
      fec_batch_id: '1234',
      fec_image_url: 'image.test.com',
      fec_submission_id: 'FEC-1234567',
      fec_message: 'Message Goes Here',
      fec_status: 'COMPLETED',
      fecfile_error: '',
      fecfile_task_state: 'COMPLETED',
      id: 0,
      created: '10/10/2010',
      updated: '10/12/2010',
    },
  });
}

export function testF3(): Form3 {
  return Form3.fromJSON({
    id: '999',
    calculation_status: 'SUCCEEDED',
    coverage_from_date: '2022-05-25',
    coverage_through_date: '2022-06-30',
    form_type: 'F3N',
    report_type: 'F3',
    report_code: 'Q1',
    report_status: 'In progress',
    report_code_label: 'APRIL 15 QUARTERLY REPORT (Q1)',
    upload_submission: UploadSubmission.fromJSON({}),
    webprint_submission: {
      fec_email: 'test@test.com',
      fec_batch_id: '1234',
      fec_image_url: 'image.test.com',
      fec_submission_id: 'FEC-1234567',
      fec_message: 'Message Goes Here',
      fec_status: 'COMPLETED',
      fecfile_error: '',
      fecfile_task_state: 'COMPLETED',
      id: 0,
      created: '10/10/2010',
      updated: '10/12/2010',
    },
    election_cycle_id: 'ec-1',
  });
}

export function testElectionCycle(): ElectionCycle {
  return ElectionCycle.fromJson({
    id: 'ec-1',
    committee_account: 'ca-1',
    office: 'House',
    election_type: 'General',
    election_year: '2000',
    start_date: '2025-01-01',
    end_date: '2025-12-31',
    has_form3: false,
  });
}

export function testF24() {
  return Form24.fromJSON({
    id: '999',
    coverage_from_date: '2022-05-25',
    coverage_through_date: '2022-06-30',
    form_type: 'F24N',
    report_type: 'F24',
    report_code: 'Q1',
    report_status: 'In progress',
    report_code_label: '24 HOUR',
    name: '24-Hour: Initial Name',
    upload_submission: UploadSubmission.fromJSON({}),
    webprint_submission: {
      fec_email: 'test@test.com',
      fec_batch_id: '1234',
      fec_image_url: 'image.test.com',
      fec_submission_id: 'FEC-1234567',
      fec_message: 'Message Goes Here',
      fec_status: 'COMPLETED',
      fecfile_error: '',
      fecfile_task_state: 'COMPLETED',
      id: 0,
      created: '10/10/2010',
      updated: '10/12/2010',
    },
  });
}

export function testNavigationEvent(): NavigationEvent {
  return {
    action: NavigationAction.SAVE,
    destination: NavigationDestination.LIST,
  };
}

interface Selector<T> {
  selector: MemoizedSelector<object, T, DefaultProjectorFn<T>>;
  value: T;
}

export function testMockStore(): {
  initialState: {
    fecfile_online_userLoginData: UserLoginData;
    fecfile_online_activeReport: Report | undefined;
    fecfile_online_navigationEvent: NavigationEvent | undefined;
  };
  selectors: [Selector<UserLoginData>, Selector<Report>, Selector<NavigationEvent>];
} {
  return {
    initialState: {
      fecfile_online_userLoginData: initUserLoginData,
      fecfile_online_activeReport: initActiveReport,
      fecfile_online_navigationEvent: initNavigationEvent,
    },
    selectors: [
      { selector: selectUserLoginData, value: testUserLoginData() },
      { selector: selectActiveReport, value: testActiveReport() },
      { selector: selectNavigationEvent, value: testNavigationEvent() },
    ],
  };
}

export function testContact() {
  return Contact.fromJSON({
    id: '111',
    type: ContactTypes.INDIVIDUAL,
    candidate_id: '999',
    committee_id: '888',
    name: 'Organization LLC',
    last_name: 'Smith',
    first_name: 'Joe',
    middle_name: 'James',
    prefix: 'Mr',
    suffix: 'Jr',
    street_1: '123 Main St',
    street_2: 'Apt B',
    city: 'Anytown',
    state: 'VA',
    zip: '22201',
    employer: 'Plumbing, Inc.',
    occupation: 'plumber',
    candidate_office: CandidateOfficeTypes.HOUSE,
    candidate_state: 'VA',
    candidate_district: '1',
    telephone: '555-555-5555',
    country: 'USA',
    created: '8/27/2023',
    updated: null,
    deleted: null,
    has_transaction_or_report: true,
  });
}

export function testIndividual() {
  return Contact.fromJSON({
    id: '111',
    type: ContactTypes.INDIVIDUAL,
    last_name: 'Smith',
    first_name: 'Joe',
    middle_name: 'James',
    prefix: 'Mr',
    suffix: 'Jr',
    street_1: '123 Main St',
    street_2: 'Apt B',
    city: 'Anytown',
    state: 'VA',
    zip: '22201',
    employer: 'Plumbing, Inc.',
    occupation: 'plumber',
    telephone: '555-555-5555',
    country: 'USA',
  });
}

export function testCandidate() {
  return Contact.fromJSON({
    id: '111',
    type: ContactTypes.CANDIDATE,
    last_name: 'Smith',
    first_name: 'Joe',
    middle_name: 'James',
    prefix: 'Mr',
    suffix: 'Jr',
    street_1: '123 Main St',
    street_2: 'Apt B',
    city: 'Anytown',
    state: 'VA',
    zip: '22201',
    employer: 'Plumbing, Inc.',
    occupation: 'plumber',
    telephone: '555-555-5555',
    country: 'USA',
    candidate_id: '999',
    candidate_office: CandidateOfficeTypes.HOUSE,
    candidate_state: 'VA',
    candidate_district: '1',
  });
}

export function testOrganization() {
  return Contact.fromJSON({
    id: '111',
    type: ContactTypes.ORGANIZATION,
    name: 'Organization LLC',
    street_1: '123 Main St',
    street_2: 'Apt B',
    city: 'Anytown',
    state: 'VA',
    zip: '22201',
    telephone: '555-555-5555',
    country: 'USA',
  });
}

export function testCommittee() {
  return Contact.fromJSON({
    id: '111',
    type: ContactTypes.COMMITTEE,
    name: 'Organization LLC',
    street_1: '123 Main St',
    street_2: 'Apt B',
    city: 'Anytown',
    state: 'VA',
    zip: '22201',
    telephone: '555-555-5555',
    country: 'USA',
    committee_id: '888',
  });
}

export function getTestIndividualReceipt(): SchATransaction {
  return SchATransaction.fromJSON({
    id: '123',
    transaction_type_identifier: ScheduleATransactionTypes.INDIVIDUAL_RECEIPT,
    report_ids: ['999'],
    contribution_amount: '202.2',
    contribution_date: '2022-02-02',
    entity_type: ContactTypes.INDIVIDUAL,
    contributor_organization_name: 'org name',
    contributor_street_1: '123 Main St',
    contributor_city: 'city',
    contributor_state: 'VA',
    contributor_zip: '20001',
    contributor_employer: 'employer',
    contributor_occupation: 'occupation',
    memo_text: MemoText.fromJSON({ text4000: 'Memo!' }),
    contact_1_id: '456',
    contact_1: Contact.fromJSON({
      id: 'testId',
      type: ContactTypes.INDIVIDUAL,
      last_name: 'testLn1',
      first_name: 'testFn1',
      middle_name: 'testMn1',
      prefix: 'testPrefix1',
      suffix: 'testSuffix1',
      employer: 'testEmployer1',
      occupation: 'testOccupation1',
      street_1: 'testStreet1',
      street_2: 'testStreet2',
      city: 'testCity1',
      state: 'VA',
      zip: '12345',
    }),
  });
}

export function testScheduleATransaction() {
  return SchATransaction.fromJSON({
    form_type: 'SA15',
    report_ids: ['3cd741da-aa57-4cc3-8530-667e8b7bad78'],
    transaction_type_identifier: ScheduleATransactionTypes.OFFSET_TO_OPERATING_EXPENDITURES,
    transaction_id: 'AAAAAAAAAAAAAAAAAAA',
    entity_type: ContactTypes.COMMITTEE,
    contributor_organization_name: 'org name',
    contributor_street_1: '123 Main St',
    contributor_city: 'city',
    contributor_state: 'VA',
    contributor_zip: '20001',
    contribution_date: '2022-08-11',
    contribution_amount: 1,
    contribution_aggregate: 2,
    contribution_purpose_descrip: 'JF Memo: test',
    aggregation_group: AggregationGroups.GENERAL,
    memo_code: true,
    donor_committee_fec_id: 'C00000000',
    reports: [
      {
        report_type: 'F3X',
        report_code: 'Q1',
        report_code_label: 'APRIL 15 QUARTERLY REPORT (Q1)',
        coverage_through_date: '2024-04-20',
      },
    ],
  });
}

export function testScheduleBTransaction() {
  return SchBTransaction.fromJSON({
    form_type: 'SB21b',
    report_ids: ['3cd741da-aa57-4cc3-8530-667e8b7bad78'],
    transaction_type_identifier: ScheduleBTransactionTypes.OPERATING_EXPENDITURE,
    transaction_id: 'AAAAAAAAAAAAAAAAAAA',
    entity_type: ContactTypes.ORGANIZATION,
    contributor_organization_name: 'org name',
    contributor_street_1: '123 Main St',
    contributor_city: 'city',
    contributor_state: 'VA',
    contributor_zip: '20001',
    contribution_date: '2022-08-11',
    expenditure_date: '2022-08-11',
    contribution_amount: 1,
    contribution_aggregate: 2,
    aggregation_group: AggregationGroups.GENERAL_DISBURSEMENT,
    reports: [
      {
        report_type: 'F3X',
        report_code: 'Q1',
        report_code_label: 'APRIL 15 QUARTERLY REPORT (Q1)',
      },
    ],
  });
}

export function testIndependentExpenditure() {
  return SchETransaction.fromJSON({
    transaction_type_identifier: ScheduleETransactionTypes.INDEPENDENT_EXPENDITURE,
  });
}

export function createTestTransactionListRecord() {
  const testTransactionListRecord = new TransactionListRecord();
  testTransactionListRecord.id = '123';
  testTransactionListRecord.transaction_type_identifier = ScheduleATransactionTypes.INDIVIDUAL_RECEIPT;
  testTransactionListRecord.form_type = 'SA15';
  testTransactionListRecord.transaction_id = 'AAAAAAAAAAAAAAAAAAA';
  testTransactionListRecord.line_label = 'test_line_label';
  testTransactionListRecord.itemized = true;
  testTransactionListRecord.force_unaggregated = false;
  testTransactionListRecord.name = 'test_name';
  testTransactionListRecord.date = new Date('2022-08-11');
  testTransactionListRecord.memo_code = false;
  testTransactionListRecord.amount = 100;
  testTransactionListRecord.balance = 100;
  testTransactionListRecord.aggregate = 100;
  testTransactionListRecord.report_code_label = 'test_report_code_label';
  return testTransactionListRecord;
}

export function getTestTransactionByType(
  transactionType: TransactionTypes,
  parentTransactionType?: TransactionTypes,
): Transaction {
  const transaction = TransactionTypeUtils.factory(transactionType).getNewTransaction();
  if (parentTransactionType) {
    transaction.parent_transaction = TransactionTypeUtils.factory(parentTransactionType).getNewTransaction();
  }
  return transaction;
}

export function testTemplateMap(): TransactionTemplateMapType {
  return {
    last_name: 'contributor_last_name',
    first_name: 'contributor_first_name',
    middle_name: 'contributor_middle_name',
    prefix: 'contributor_prefix',
    suffix: 'contributor_suffix',
    street_1: 'contributor_street_1',
    street_2: 'contributor_street_2',
    city: 'contributor_city',
    state: 'contributor_state',
    zip: 'contributor_zip',
    employer: 'contributor_employer',
    occupation: 'contributor_occupation',
    organization_name: 'contributor_organization_name',
    committee_fec_id: 'donor_committee_fec_id',
    committee_name: 'donor_committee_name',
    candidate_fec_id: 'donor_candidate_fec_id',
    candidate_last_name: 'donor_candidate_last_name',
    candidate_first_name: 'donor_candidate_first_name',
    candidate_middle_name: 'donor_candidate_middle_name',
    candidate_prefix: 'donor_candidate_prefix',
    candidate_suffix: 'donor_candidate_suffix',
    candidate_office: 'donor_candidate_office',
    candidate_state: 'donor_candidate_state',
    candidate_district: 'donor_candidate_district',
    date: 'contribution_date',
    date2: '',
    memo_code: 'memo_code',
    amount: 'contribution_amount',
    balance: 'loan_balance',
    aggregate: 'contribution_aggregate',
    calendar_ytd: '',
    aggregate_general_elec_expended: '',
    entity_election_cycle_to_date: 'entity_election_cycle_to_date',
    general_election_year: 'general_election_year',
    purpose_description: 'contribution_purpose_descrip',
    text4000: 'text4000',
    category_code: '',
    election_code: 'election_code',
    election_other_description: 'election_other_description',
    payment_to_date: '',
    due_date: '',
    loan_due_date_is_date: '',
    secured: '',
    interest_rate: '',
    loan_interest_rate_is_percent: '',
    secondary_name: 'ind_name_account_location',
    secondary_street_1: 'account_street_1',
    secondary_street_2: 'account_street_2',
    secondary_city: 'account_city',
    secondary_state: 'account_state',
    secondary_zip: 'account_zip',
    signatory_1_last_name: 'treasurer_last_name',
    signatory_1_first_name: 'treasurer_first_name',
    signatory_1_middle_name: 'treasurer_middle_name',
    signatory_1_prefix: 'treasurer_prefix',
    signatory_1_suffix: 'treasurer_suffix',
    signatory_1_date: 'treasurer_date_signed',
    signatory_2_last_name: 'authorized_last_name',
    signatory_2_first_name: 'authorized_first_name',
    signatory_2_middle_name: 'authorized_middle_name',
    signatory_2_prefix: 'authorized_prefix',
    signatory_2_suffix: 'authorized_suffix',
    signatory_2_title: 'authorized_title',
    signatory_2_date: 'authorized_date_signed',
    quaternary_committee_fec_id: 'designating_committee_id_number',
    quaternary_committee_name: 'designating_committee_name',
    quinary_committee_fec_id: 'subordinate_committee_id_number',
    quinary_committee_name: 'subordinate_committee_name',
    quinary_street_1: 'subordinate_street_1',
    quinary_street_2: 'subordinate_street_2',
    quinary_city: 'subordinate_city',
    quinary_state: 'subordinate_state',
    quinary_zip: 'subordinate_zip',
  };
}

export const detectChangesAndWait = () => {
  return new Promise((resolve) => setTimeout(resolve, 0));
};
