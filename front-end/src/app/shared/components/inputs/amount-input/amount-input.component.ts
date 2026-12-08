import { Component, computed, inject, input, OnInit, viewChild } from '@angular/core';
import { AbstractControl, FormsModule, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ReportTypes, ScheduleATransactionTypes } from 'app/shared/models';
import { Form3X } from 'app/shared/models/reports/form-3x.model';
import { ScheduleETransactionTypes, SchETransaction } from 'app/shared/models/sche-transaction.model';
import { ScheduleIds } from 'app/shared/models/transaction.model';
import { Form24Service } from 'app/shared/services/form-24.service';
import { DateUtils } from 'app/shared/utils/date.utils';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { derivedAsync } from 'ngxtension/derived-async';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { CalendarComponent } from '../../calendar/calendar.component';
import { ErrorMessagesComponent } from '../../error-messages/error-messages.component';
import { BaseInputComponent } from '../base-input.component';
import { InputNumberComponent } from '../input-number/input-number.component';
import {
  LinkedReportInputComponent,
  LinkedReportTooltipText,
} from '../linked-report-input/linked-report-input.component';
import { MemoCodeInputComponent } from '../memo-code/memo-code.component';

@Component({
  selector: 'app-amount-input',
  styleUrls: ['./amount-input.component.scss'],
  templateUrl: './amount-input.component.html',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    InputText,
    CalendarComponent,
    LinkedReportInputComponent,
    MemoCodeInputComponent,
    InputNumberComponent,
    ErrorMessagesComponent,
    TooltipModule,
  ],
})
export class AmountInputComponent extends BaseInputComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly form24Service = inject(Form24Service);
  readonly report = this.store.selectSignal(selectActiveReport);
  readonly contributionAmountReadOnly = input(false);
  readonly negativeAmountValueOnly = input(false);
  readonly showAggregate = input(true);
  readonly showCalendarYTD = input(false);
  readonly showPayeeCandidateYTD = input(false);
  readonly memoHasOptional = input(false);
  readonly memoItemHelpText = input<string | undefined>();

  readonly amountInput = viewChild.required<InputNumber>('amountInput');
  readonly contributionAmountInputStyleClass = computed(() => (this.contributionAmountReadOnly() ? 'readonly' : ''));
  readonly dateLabel = computed(() => {
    if (this.report().report_type === ReportTypes.F3X) {
      switch (this.transaction()?.transaction_type_identifier) {
        case ScheduleATransactionTypes.EARMARK_RECEIPT:
          return 'DATE RECEIVED FROM<br><span class="date-label-nowrap">CONTRIBUTOR BY CONDUIT</span>';
        case ScheduleATransactionTypes.EARMARK_MEMO:
          return 'DATE RECEIVED<br>FROM CONDUIT';
      }
    }
    return this.transactionType()?.dateLabel || '';
  });

  readonly isF24 = computed(() => this.report().isF24);
  readonly isF3 = computed(() => this.report().isF3);
  readonly isIE = computed(() => {
    const transactionType = this.transaction()?.transaction_type_identifier;
    if (!transactionType) return false;
    return Object.keys(ScheduleETransactionTypes).includes(transactionType);
  });
  readonly linked24 = derivedAsync(async () => {
    if (!this.isIE()) return undefined;
    const reports = this.transaction()?.reports;
    const report = reports?.find((report) => report.report_type === ReportTypes.F24);
    if (!report) return undefined;
    return await this.form24Service.get(report.id!);
  });
  readonly linked24Label = computed(() => {
    const report = this.linked24();
    if (!report) return '';
    return report.name ?? '';
  });
  readonly tooltipText = LinkedReportTooltipText;

  protected readonly isLoanRepayment = computed(
    () => !!this.transaction()?.loan_id && this.transactionType()?.scheduleId !== ScheduleIds.C,
  );
  protected readonly isDebtRepayment = computed(
    () => !!this.transaction()?.debt_id && this.transactionType()?.scheduleId !== ScheduleIds.D,
  );

  ngOnInit(): void {
    if (this.isDebtRepayment() || this.isLoanRepayment()) {
      this.form.get(this.templateMap.date)?.addValidators((control: AbstractControl): ValidationErrors | null => {
        const form3X = this.report() as Form3X;
        const date = control.value;
        if (date && !DateUtils.isWithin(date, form3X.coverage_from_date, form3X.coverage_through_date)) {
          const message = 'Date must fall within the report date range.';
          return { invaliddate: { msg: message } };
        }
        return null;
      });
    }

    // For Schedule E memos, insert the calendar_ytd from the parent into the form control
    const transaction = this.transaction();
    if (transaction) {
      if (transaction.transactionType.inheritCalendarYTD) {
        this.form
          .get(transaction.transactionType.templateMap.calendar_ytd)
          ?.setValue((transaction.parent_transaction as SchETransaction)?.calendar_ytd_per_election_office);
      }
    }

    if (this.templateMap['date2']) {
      const dateKey = this.templateMap['date'];
      const date2Key = this.templateMap['date2'];

      const dateControl = this.form.get(dateKey);
      const date2Control = this.form.get(date2Key);

      /* eslint-disable @typescript-eslint/no-explicit-any */
      const isEmpty = (val: any) =>
        !val || val === 'MM/DD/YYYY' || (typeof val === 'string' && val.replace(/[_/]/g, '') === '');

      const requireIfOtherEmpty = (otherControl: AbstractControl | null) => {
        return (control: AbstractControl): ValidationErrors | null => {
          if (isEmpty(control.value) && isEmpty(otherControl?.value)) {
            return { required: true };
          }
          return null;
        };
      };

      dateControl?.addValidators(requireIfOtherEmpty(date2Control));
      date2Control?.addValidators(requireIfOtherEmpty(dateControl));

      dateControl?.valueChanges.subscribe(() => {
        date2Control?.updateValueAndValidity({ emitEvent: false });
      });

      date2Control?.valueChanges.subscribe(() => {
        dateControl?.updateValueAndValidity({ emitEvent: false });
      });
    }
  }

  onInputAmount() {
    if (this.negativeAmountValueOnly()) {
      // Automatically convert the amount value to a negative dollar amount.
      const inputValue = this.amountInput().input.nativeElement.value;
      if (inputValue.startsWith('$')) {
        const value = Number(Number.parseInt(inputValue.slice(1)).toFixed(2));
        this.amountInput().updateInput(-1 * value, undefined, 'insert', undefined);
      }
    }
  }
}
