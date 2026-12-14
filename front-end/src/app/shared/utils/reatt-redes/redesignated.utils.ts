import { ReattRedesTypes, ReattRedesUtils } from './reatt-redes.utils';
import type { SchBTransaction } from '../../models/schb-transaction.model';
import { SchATransaction } from 'app/shared/models/scha-transaction.model';
import { ScheduleIds } from 'app/shared/models';

export class RedesignatedUtils {
  public static overlayTransactionProperties(
    transaction: SchATransaction | SchBTransaction,
    activeReportId?: string,
  ): SchATransaction | SchBTransaction {
    if (!transaction.reattribution_redesignation_tag) {
      let purposeDescrip: string | undefined;

      if (transaction.transactionType.scheduleId === ScheduleIds.A) {
        purposeDescrip = (transaction as SchATransaction).contribution_purpose_descrip;
      }
      if (transaction.transactionType.scheduleId === ScheduleIds.B) {
        purposeDescrip = (transaction as SchBTransaction).expenditure_purpose_descrip;
      }

      if (purposeDescrip) {
        const prefix = `[Original purpose description: ${purposeDescrip}] `;
        ReattRedesUtils.updateMemo(transaction, prefix);
      }
      if (transaction.report_ids?.includes(activeReportId as string)) {
        const newDescrip = 'See redesignation below.';
        if (transaction.transactionType.scheduleId === ScheduleIds.A) {
          (transaction as SchATransaction).contribution_purpose_descrip = newDescrip;
        }
        if (transaction.transactionType.scheduleId === ScheduleIds.B) {
          (transaction as SchBTransaction).expenditure_purpose_descrip = newDescrip;
        }
      } else {
        const report_code: string =
          transaction.getForm3X()?.report_code_label ?? transaction.getForm3()?.report_code_label ?? '';

        const newDescrip = `(Originally disclosed on ${report_code}.) See redesignation below.`;
        if (transaction.transactionType.scheduleId === ScheduleIds.A) {
          (transaction as SchATransaction).contribution_purpose_descrip = newDescrip;
        }
        if (transaction.transactionType.scheduleId === ScheduleIds.B) {
          (transaction as SchBTransaction).expenditure_purpose_descrip = newDescrip;
        }
      }
      transaction.reattribution_redesignation_tag = ReattRedesTypes.REDESIGNATED;
    }

    Object.assign(transaction.transactionType, {
      accordionTitle: 'AUTO-POPULATED',
      accordionSubText: 'Review contact, disbursement, and additional information in the redesignation from section.',
      hideContactLookup: true,
    });

    transaction.fields_to_validate = transaction.fields_to_validate?.filter(
      (field) => field !== transaction.transactionType.templateMap.purpose_description,
    );

    return transaction;
  }
}
