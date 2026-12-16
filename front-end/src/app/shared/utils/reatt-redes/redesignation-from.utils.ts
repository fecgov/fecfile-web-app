import { FormGroup, Validators } from '@angular/forms';
import type { SchBTransaction } from '../../models/schb-transaction.model';
import type { TemplateMapKeyType } from '../../models/transaction-type.model';
import { DateUtils } from '../date.utils';
import { ReattRedesTypes } from './reatt-redes.utils';
import type { SubscriptionFormControl } from '../subscription-form-control';
import { SchATransaction, ScheduleIds } from 'app/shared/models';

export class RedesignationFromUtils {
  private static readOnlyFields = [
    'organization_name',
    'last_name',
    'first_name',
    'middle_name',
    'prefix',
    'suffix',
    'employer',
    'occupation',
    'street_1',
    'street_2',
    'city',
    'state',
    'zip',
    'date',
    'amount',
    'purpose_description',
    'committee_fec_id',
    'committee_name',
    'election_code',
    'election_other_description',
    'category_code',
    'candidate_fec_id',
    'candidate_last_name',
    'candidate_first_name',
    'candidate_middle_name',
    'candidate_prefix',
    'candidate_suffix',
    'candidate_office',
    'candidate_state',
    'candidate_district',
    'memo_code',
  ];

  public static overlayTransactionProperties(
    transaction: SchBTransaction | SchATransaction,
    redesignatedTransaction?: SchBTransaction | SchATransaction,
    activeReportId?: string,
  ): SchBTransaction | SchATransaction {
    if (redesignatedTransaction) {
      transaction.reatt_redes_id = redesignatedTransaction.id;
      transaction.reatt_redes = redesignatedTransaction;
      transaction.contact_1 = redesignatedTransaction.contact_1;
      transaction.contact_1_id = redesignatedTransaction.contact_1_id;
      transaction.contact_2_id = redesignatedTransaction.contact_2_id;
      transaction.contact_2 = redesignatedTransaction.contact_2;
      transaction.election_code = redesignatedTransaction.election_code;
      transaction.election_other_description = redesignatedTransaction.election_other_description;
    }
    if (activeReportId) transaction.report_ids = [activeReportId];
    transaction.reattribution_redesignation_tag = ReattRedesTypes.REDESIGNATION_FROM;

    Object.assign(transaction.transactionType, {
      accordionTitle: 'AUTO-POPULATED',
      accordionSubText: 'Review contact, disbursement, and additional information in the redesignation from section.',
      formTitle: 'Redesignation from',
      contactTitle: 'Contact',
      dateLabel: 'REDESIGNATION DATE',
      amountLabel: 'REDESIGNATED AMOUNT',
      generatePurposeDescription: (transaction: SchBTransaction | SchATransaction): string => {
        if (!transaction.reatt_redes) return '';

        let date: Date | undefined;
        if (transaction.transactionType.scheduleId === ScheduleIds.B) {
          date = (transaction.reatt_redes as SchBTransaction).expenditure_date;
          if (!date) throw new Error('No expenditure date!');
        } else if (transaction.transactionType.scheduleId === ScheduleIds.A) {
          date = (transaction.reatt_redes as SchATransaction).contribution_date;
          if (!date) throw new Error('No contribution date!');
        }

        return `Redesignation - Contribution from ${DateUtils.convertDateToSlashFormat(date)}`;
      },
      hideContactLookup: true,
    });

    // Remove purpose description and memo code from list of fields to validate on the backend
    transaction.fields_to_validate = transaction.fields_to_validate?.filter(
      (field) =>
        field !== transaction.transactionType.templateMap.purpose_description &&
        field !== transaction.transactionType.templateMap.memo_code,
    );
    return transaction;
  }

  public static overlayForm(
    fromForm: FormGroup,
    transaction: SchBTransaction | SchATransaction,
    toForm: FormGroup,
  ): FormGroup {
    const templateMap = transaction.transactionType.templateMap;
    const purposeDescriptionControl = fromForm.get(templateMap.purpose_description);
    // Update purpose description for rules that are independent of the transaction date being in the report.
    purposeDescriptionControl?.clearAsyncValidators();
    fromForm.get('memo_code')?.clearAsyncValidators();
    fromForm.get('memo_code')?.addValidators(Validators.requiredTrue);
    fromForm.get('memo_code')?.setValue(true);

    // Watch for changes to the "TO" transaction amount and copy the negative of it to the "FROM" transaction amount.
    (toForm.get(templateMap.amount) as SubscriptionFormControl)?.addSubscription((amount) => {
      fromForm.get(templateMap.amount)?.setValue(-1 * parseFloat(amount));
    });

    (toForm.get(templateMap.date) as SubscriptionFormControl)?.addSubscription((date) => {
      fromForm.get(templateMap.date)?.setValue(date);
    });

    RedesignationFromUtils.readOnlyFields.forEach((field) =>
      fromForm.get(templateMap[field as TemplateMapKeyType])?.disable(),
    );

    return fromForm;
  }
}
