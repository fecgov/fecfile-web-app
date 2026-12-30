import { Exclude, Expose, plainToInstance, Type } from 'class-transformer';
import { schema as f3Schema } from 'fecfile-validate/fecfile_validate_js/dist/F3';
import { ScheduleATransactionTypes } from '../scha-transaction.model';
import { ScheduleBTransactionTypes } from '../schb-transaction.model';
import { ScheduleCTransactionTypes } from '../schc-transaction.model';
import { ScheduleDTransactionTypes } from '../schd-transaction.model';
import { ScheduleFTransactionTypes } from '../schf-transaction.model';
import { TransactionTypes } from '../transaction.model';
import { BaseForm3 } from './base-form-3';
import { ReportTypes } from './report.model';
import { ElectionCycle } from 'app/tools/election-cycle/election-cycle.model';

export const F3FormTypes = {
  F3N: 'F3N',
  F3A: 'F3A',
  F3T: 'F3T',
} as const;
export type F3FormTypes = (typeof F3FormTypes)[keyof typeof F3FormTypes];

export class Form3 extends BaseForm3 {
  schema = f3Schema;
  report_type = ReportTypes.F3;
  form_type: F3FormTypes = F3FormTypes.F3N;
  election_state: string | undefined;
  election_district: string | undefined;

  @Expose({ name: 'election_cycle', toClassOnly: true })
  @Type(() => ElectionCycle)
  electionCycle?: ElectionCycle | null;

  @Expose({ name: 'next_election_cycle', toClassOnly: true })
  @Type(() => ElectionCycle)
  nextElectionCycle?: ElectionCycle | null;

  @Expose({ name: 'election_cycle_id', toPlainOnly: true })
  get electionCycleIdForSerialization(): string | null | undefined {
    return this.electionCycle === null ? null : this.electionCycle?.id;
  }

  @Expose({ name: 'next_election_cycle_id', toPlainOnly: true })
  get nextElectionCycleIdForSerialization(): string | null | undefined {
    return this.nextElectionCycle === null ? null : this.nextElectionCycle?.id;
  }

  L6a_total_contributions_period: number | undefined;
  L6b_total_contribution_refunds_period: number | undefined;
  L6c_net_contributions_period: number | undefined;
  L7a_total_operating_expenditures_period: number | undefined;
  L7b_total_offsets_to_operating_expenditures_period: number | undefined;
  L7c_net_operating_expenditures_period: number | undefined;
  L8_cash_on_hand_at_close_period: number | undefined;
  L9_debts_owed_to_committee_period: number | undefined;
  L10_debts_owed_by_committee_period: number | undefined;
  L11ai_individuals_itemized_period: number | undefined;
  L11aii_individuals_unitemized_period: number | undefined;
  L11aiii_total_individual_period: number | undefined;
  L11b_political_party_committees_period: number | undefined;
  L11c_other_political_committees_period: number | undefined;
  L11d_the_candidate_period: number | undefined;
  L11e_total_contributions_period: number | undefined;
  L12_transfers_from_other_authorized_committees_period: number | undefined;
  L13a_loans_made_or_guaranteed_by_the_candidate_period: number | undefined;
  L13b_all_other_loans_period: number | undefined;
  L13c_total_loans_period: number | undefined;
  L14_offsets_to_operating_expenditures_period: number | undefined;
  L15_other_receipts_period: number | undefined;
  L16_total_receipts_period: number | undefined;
  L17_operating_expenditures_period: number | undefined;
  L18_transfers_to_other_authorized_committees_period: number | undefined;
  L19a_loan_repayments_of_loans_made_or_guaranteed_by_candidate_period: number | undefined;
  L19b_loan_repayments_of_all_other_loans_period: number | undefined;
  L19c_total_loan_repayments_period: number | undefined;
  L20a_refunds_to_individuals_period: number | undefined;
  L20b_refunds_to_political_party_committees_period: number | undefined;
  L20c_refunds_to_other_political_committees_period: number | undefined;
  L20d_total_contribution_refunds_period: number | undefined;
  L21_other_disbursements_period: number | undefined;
  L22_total_disbursements_period: number | undefined;
  L23_cash_on_hand_beginning_reporting_period: number | undefined;
  L24_total_receipts_period: number | undefined;
  L25_subtotals_period: number | undefined;
  L26_total_disbursements_period: number | undefined;
  L27_cash_on_hand_at_close_period: number | undefined;
  L6a_total_contributions_ytd: number | undefined;
  L6b_total_contribution_refunds_ytd: number | undefined;
  L6c_net_contributions_ytd: number | undefined;
  L7a_total_operating_expenditures_ytd: number | undefined;
  L7b_total_offsets_to_operating_expenditures_ytd: number | undefined;
  L7c_net_operating_expenditures_ytd: number | undefined;
  L11ai_individuals_itemized_ytd: number | undefined;
  L11aii_individuals_unitemized_ytd: number | undefined;
  L11aiii_total_individual_ytd: number | undefined;
  L11b_political_party_committees_ytd: number | undefined;
  L11c_other_political_committees_ytd: number | undefined;
  L11d_the_candidate_ytd: number | undefined;
  L11e_total_contributions_ytd: number | undefined;
  L12_transfers_from_other_authorized_committees_ytd: number | undefined;
  L13a_loans_made_or_guaranteed_by_the_candidate_ytd: number | undefined;
  L13b_all_other_loans_ytd: number | undefined;
  L13c_total_loans_ytd: number | undefined;
  L14_offsets_to_operating_expenditures_ytd: number | undefined;
  L15_other_receipts_ytd: number | undefined;
  L16_total_receipts_ytd: number | undefined;
  L17_operating_expenditures_ytd: number | undefined;
  L18_transfers_to_other_authorized_committees_ytd: number | undefined;
  L19a_loan_repayments_of_loans_made_or_guaranteed_by_candidate_ytd: number | undefined;
  L19b_loan_repayments_of_all_other_loans_ytd: number | undefined;
  L19c_total_loan_repayments_ytd: number | undefined;
  L20a_refunds_to_individuals_ytd: number | undefined;
  L20b_refunds_to_political_party_committees_ytd: number | undefined;
  L20c_refunds_to_other_political_committees_ytd: number | undefined;
  L20d_total_contribution_refunds_ytd: number | undefined;
  L21_other_disbursements_ytd: number | undefined;
  L22_total_disbursements_ytd: number | undefined;

  L6a_total_contributions_ect: number | undefined;
  L6b_total_contribution_refunds_ect: number | undefined;
  L6c_net_contributions_ect: number | undefined;
  L7a_total_operating_expenditures_ect: number | undefined;
  L7b_total_offsets_to_operating_expenditures_ect: number | undefined;
  L7c_net_operating_expenditures_ect: number | undefined;
  L11ai_individuals_itemized_ect: number | undefined;
  L11aii_individuals_unitemized_ect: number | undefined;
  L11aiii_total_individual_ect: number | undefined;
  L11b_political_party_committees_ect: number | undefined;
  L11c_other_political_committees_ect: number | undefined;
  L11d_the_candidate_ect: number | undefined;
  L11e_total_contributions_ect: number | undefined;
  L12_transfers_from_other_authorized_committees_ect: number | undefined;
  L13a_loans_made_or_guaranteed_by_the_candidate_ect: number | undefined;
  L13b_all_other_loans_ect: number | undefined;
  L13c_total_loans_ect: number | undefined;
  L14_offsets_to_operating_expenditures_ect: number | undefined;
  L15_other_receipts_ect: number | undefined;
  L16_total_receipts_ect: number | undefined;
  L17_operating_expenditures_ect: number | undefined;
  L18_transfers_to_other_authorized_committees_ect: number | undefined;
  L19a_loan_repayments_of_loans_made_or_guaranteed_by_candidate_ect: number | undefined;
  L19b_loan_repayments_of_all_other_loans_ect: number | undefined;
  L19c_total_loan_repayments_ect: number | undefined;
  L20a_refunds_to_individuals_ect: number | undefined;
  L20b_refunds_to_political_party_committees_ect: number | undefined;
  L20c_refunds_to_other_political_committees_ect: number | undefined;
  L20d_total_contribution_refunds_ect: number | undefined;
  L21_other_disbursements_ect: number | undefined;
  L22_total_disbursements_ect: number | undefined;

  @Exclude()
  override transactionTypes: TransactionTypes[] = [
    // RECEIPTS
    // CONTRIBUTIONS FROM INDIVIDUALS/PERSONS
    ScheduleATransactionTypes.INDIVIDUAL_RECEIPT,
    ScheduleATransactionTypes.TRIBAL_RECEIPT,
    ScheduleATransactionTypes.PARTNERSHIP_RECEIPT,
    ScheduleATransactionTypes.IN_KIND_RECEIPT,
    ScheduleATransactionTypes.IN_KIND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION,
    ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE,
    ScheduleATransactionTypes.RETURNED_BOUNCED_RECEIPT_INDIVIDUAL,
    ScheduleATransactionTypes.EARMARK_RECEIPT,
    ScheduleATransactionTypes.RECEIPT_FROM_UNREGISTERED_ORGANIZATION,
    ScheduleATransactionTypes.RECEIPT_FROM_UNREGISTERED_ORGANIZATION_RETURN,
    // CONTRIBUTIONS FROM REGISTERED FILERS
    ScheduleATransactionTypes.PARTY_RECEIPT,
    ScheduleATransactionTypes.PARTY_IN_KIND_RECEIPT,
    ScheduleATransactionTypes.PARTY_RETURN,
    ScheduleATransactionTypes.PAC_RECEIPT,
    ScheduleATransactionTypes.PAC_IN_KIND_RECEIPT,
    ScheduleATransactionTypes.PAC_EARMARK_RECEIPT,
    ScheduleATransactionTypes.PAC_RETURN,
    ScheduleATransactionTypes.CONTRIBUTION_FROM_CANDIDATE,
    // TRANSFERS
    ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
    ScheduleATransactionTypes.JOINT_FUNDRAISING_TRANSFER,
    ScheduleATransactionTypes.IN_KIND_TRANSFER,
    // OTHER
    ScheduleATransactionTypes.OFFSET_TO_OPERATING_EXPENDITURES,
    ScheduleATransactionTypes.OTHER_RECEIPTS,
    ScheduleATransactionTypes.INDIVIDUAL_RECOUNT_RECEIPT,
    ScheduleATransactionTypes.FEDERAL_COMMITTEE_RECOUNT_DONATION,
    ScheduleATransactionTypes.PARTY_RECOUNT_RECEIPT,
    ScheduleATransactionTypes.PAC_RECOUNT_RECEIPT,
    ScheduleATransactionTypes.TRIBAL_RECOUNT_RECEIPT,
    ScheduleATransactionTypes.UNREGISTERED_ORGANIZATION_RECOUNT_RECEIPT,
    ScheduleATransactionTypes.UNREGISTERED_RECOUNT_DONATION_FROM_ORGANIZATION,
    ScheduleATransactionTypes.PARTNERSHIP_RECOUNT_ACCOUNT_RECEIPT,

    // LOANS AND DEBTS
    ScheduleCTransactionTypes.LOAN_RECEIVED_FROM_INDIVIDUAL,
    ScheduleCTransactionTypes.LOAN_RECEIVED_FROM_BANK,
    ScheduleCTransactionTypes.LOAN_BY_COMMITTEE,
    ScheduleDTransactionTypes.DEBT_OWED_BY_COMMITTEE,
    ScheduleDTransactionTypes.DEBT_OWED_TO_COMMITTEE,
    // DISBURSEMENTS
    ScheduleBTransactionTypes.OPERATING_EXPENDITURE,
    ScheduleBTransactionTypes.IN_KIND_OUT_FROM_UNREGISTERED_ORGANIZATION,
    ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE,
    ScheduleBTransactionTypes.OPERATING_EXPENDITURE_VOID,
    ScheduleBTransactionTypes.OPERATING_EXPENDITURE_CREDIT_CARD_PAYMENT,
    ScheduleBTransactionTypes.OPERATING_EXPENDITURE_STAFF_REIMBURSEMENT,
    ScheduleBTransactionTypes.OPERATING_EXPENDITURE_PAYMENT_TO_PAYROLL,
    ScheduleBTransactionTypes.TRANSFER_TO_AFFILIATES,
    ScheduleBTransactionTypes.TRANSFER_TO_OTHER_AUTHORIZED_COMMITTEES,
    ScheduleBTransactionTypes.OTHER_DISBURSEMENT_CREDIT_CARD_PAYMENT,
    ScheduleBTransactionTypes.OTHER_DISBURSEMENT_PAYMENT_TO_PAYROLL,
    ScheduleFTransactionTypes.COORDINATED_PARTY_EXPENDITURE,
    ScheduleFTransactionTypes.COORDINATED_PARTY_EXPENDITURE_VOID,
    ScheduleBTransactionTypes.OTHER_DISBURSEMENT,
    ScheduleBTransactionTypes.OTHER_DISBURSEMENT_VOID,
    ScheduleBTransactionTypes.OTHER_DISBURSEMENT_STAFF_REIMBURSEMENT,
    ScheduleBTransactionTypes.RECOUNT_ACCOUNT_DISBURSEMENT,
    ScheduleBTransactionTypes.CONTRIBUTION_TO_OTHER_FEDERAL_COMMITTEE,
    ScheduleBTransactionTypes.CONTRIBUTION_TO_OTHER_FEDERAL_CANDIDATE,
    ScheduleBTransactionTypes.CONTRIBUTION_TO_UNREGISTERED_ORGANIZATION,
    ScheduleBTransactionTypes.DISGORGEMENT,
    ScheduleBTransactionTypes.REFUND_INDIVIDUAL_CONTRIBUTION,
    ScheduleBTransactionTypes.REFUND_INDIVIDUAL_CONTRIBUTION_VOID,
    ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION,
    ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID,
    ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION,
    ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID,
    ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION,
    ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID,
    ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION,
    ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID,
    ScheduleBTransactionTypes.REFUND_FEDERAL_COMMITTEE_CONTRIBUTION,
    ScheduleBTransactionTypes.REFUND_FEDERAL_COMMITTEE_CONTRIBUTION_VOID,
  ];

  get formLabel() {
    return 'Form 3';
  }

  static fromJSON(json: unknown): Form3 {
    const temp = plainToInstance(Form3, json);
    // hard-coding these as 0
    temp.L6a_total_contributions_ect = 0.0;
    temp.L6b_total_contribution_refunds_ect = 0.0;
    temp.L6c_net_contributions_ect = 0.0;
    temp.L7a_total_operating_expenditures_ect = 0.0;
    temp.L7b_total_offsets_to_operating_expenditures_ect = 0.0;
    temp.L7c_net_operating_expenditures_ect = 0.0;
    temp.L11ai_individuals_itemized_ect = 0.0;
    temp.L11aii_individuals_unitemized_ect = 0.0;
    temp.L11aiii_total_individual_ect = 0.0;
    temp.L11b_political_party_committees_ect = 0.0;
    temp.L11c_other_political_committees_ect = 0.0;
    temp.L11d_the_candidate_ect = 0.0;
    temp.L11e_total_contributions_ect = 0.0;
    temp.L12_transfers_from_other_authorized_committees_ect = 0.0;
    temp.L13a_loans_made_or_guaranteed_by_the_candidate_ect = 0.0;
    temp.L13b_all_other_loans_ect = 0.0;
    temp.L13c_total_loans_ect = 0.0;
    temp.L14_offsets_to_operating_expenditures_ect = 0.0;
    temp.L15_other_receipts_ect = 0.0;
    temp.L16_total_receipts_ect = 0.0;
    temp.L17_operating_expenditures_ect = 0.0;
    temp.L18_transfers_to_other_authorized_committees_ect = 0.0;
    temp.L19a_loan_repayments_of_loans_made_or_guaranteed_by_candidate_ect = 0.0;
    temp.L19b_loan_repayments_of_all_other_loans_ect = 0.0;
    temp.L19c_total_loan_repayments_ect = 0.0;
    temp.L20a_refunds_to_individuals_ect = 0.0;
    temp.L20b_refunds_to_political_party_committees_ect = 0.0;
    temp.L20c_refunds_to_other_political_committees_ect = 0.0;
    temp.L20d_total_contribution_refunds_ect = 0.0;
    temp.L21_other_disbursements_ect = 0.0;
    temp.L22_total_disbursements_ect = 0.0;

    return temp;
  }
}

export function isForm3S(report: Form3): boolean {
  return !!report.nextElectionCycle;
}
