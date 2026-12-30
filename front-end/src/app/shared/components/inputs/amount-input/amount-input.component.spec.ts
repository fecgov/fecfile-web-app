import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { provideMockStore } from '@ngrx/store/testing';
import { FecDatePipe } from 'app/shared/pipes/fec-date.pipe';
import { getTestTransactionByType, testMockStore, testTemplateMap } from 'app/shared/utils/unit-test.utils';
import { ConfirmationService } from 'primeng/api';
import { DatePickerModule } from 'primeng/datepicker';
import { CheckboxModule } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { Tooltip, TooltipModule } from 'primeng/tooltip';
import { ErrorMessagesComponent } from '../../error-messages/error-messages.component';
import { AmountInputComponent } from './amount-input.component';
import { InputNumberComponent } from '../input-number/input-number.component';
import { SubscriptionFormControl } from 'app/shared/utils/subscription-form-control';
import { ScheduleATransactionTypes, Transaction } from 'app/shared/models';
import { Component, viewChild } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';

@Component({
  imports: [AmountInputComponent, AsyncPipe],
  standalone: true,
  template: `<app-amount-input
    [form]="form"
    [formSubmitted]="formSubmitted"
    [templateMap]="templateMap"
    [contributionAmountReadOnly]="contributionAmountReadOnly"
    [negativeAmountValueOnly]="!!transaction.transactionType.negativeAmountValueOnly"
    [showAggregate]="!!transaction.transactionType.showAggregate"
    [showCalendarYTD]="!!transaction.transactionType.showCalendarYTD"
    [showPayeeCandidateYTD]="!!transaction.transactionType.showPayeeCandidateYTD"
    [transaction]="transaction"
    [memoHasOptional]="(memoHasOptional | async)!"
    [negativeAmountValueOnly]="negativeAmountValueOnly"
  />`,
})
class TestHostComponent {
  form: FormGroup = new FormGroup(
    {
      contribution_date: new SubscriptionFormControl(''),
      memo_code: new SubscriptionFormControl(''),
      contribution_amount: new SubscriptionFormControl(''),
      contribution_aggregate: new SubscriptionFormControl(''),
      entity_election_cycle_to_date: new SubscriptionFormControl(''),
      disbursement_date: new SubscriptionFormControl(''),
      dissemination_date: new SubscriptionFormControl(''),
      expenditure_date: new SubscriptionFormControl(''),
      expenditure_amount: new SubscriptionFormControl(''),
      calendar_ytd_per_election_office: new SubscriptionFormControl(''),
    },
    { updateOn: 'blur' },
  );
  formSubmitted = false;
  templateMap = testTemplateMap();
  transaction: Transaction = getTestTransactionByType(ScheduleATransactionTypes.LOAN_RECEIVED_FROM_BANK_RECEIPT);
  contributionAmountReadOnly = false;
  memoHasOptional: Observable<boolean> = of(false);
  negativeAmountValueOnly = false;

  component = viewChild.required(AmountInputComponent);
}

describe('AmountInputComponent', () => {
  let component: AmountInputComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CheckboxModule,
        InputNumberModule,
        DatePickerModule,
        ReactiveFormsModule,
        TooltipModule,
        AmountInputComponent,
        ErrorMessagesComponent,
        FecDatePipe,
        Dialog,
        Tooltip,
        InputNumberComponent,
      ],
      providers: [ConfirmationService, provideMockStore(testMockStore()), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);

    host = fixture.componentInstance;
    component = host.component();
  });

  afterEach(() => {
    fixture.destroy(); // destroy the fixture to avoid memory leaks & state carried between test cases
  });

  describe('default transaction', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should not call updateInput when negativeAmountValueOnly is false', () => {
      fixture.detectChanges();
      const updateInputMethodFalse = vi.spyOn(component.amountInput(), 'updateInput');
      expect(updateInputMethodFalse).toHaveBeenCalledTimes(0);
      component.onInputAmount();
      // expect(updateInputMethodFalse).toHaveBeenCalledTimes(0);
    });
  });

  describe('negativeAmountValueOnly transaction', () => {
    beforeEach(() => {
      host.negativeAmountValueOnly = true;
      fixture.detectChanges();
    });

    it('uses the transaction type date label for earmark receipt', () => {
      host.transaction = getTestTransactionByType(ScheduleATransactionTypes.EARMARK_RECEIPT);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('#date_picker_label').innerHTML).toBe(
        'DATE RECEIVED FROM<br><span class="date-label-nowrap">CONTRIBUTOR BY CONDUIT</span>',
      );
    });

    it('uses the transaction type date label for earmark memo', () => {
      host.transaction = getTestTransactionByType(ScheduleATransactionTypes.EARMARK_MEMO);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('#date_picker_label').innerHTML).toBe('DATE RECEIVED<br>FROM CONDUIT');
    });

    it('should call updateInput when negativeAmountValueOnly is true', () => {
      const updateInputMethodTrue = vi.spyOn(component.amountInput(), 'updateInput');
      component.onInputAmount();
      expect(updateInputMethodTrue).toHaveBeenCalled();
    });
    it('should negate the full grouped amount, not stop at the thousands comma', () => {
      const input = component.amountInput();
      input.input.nativeElement.value = '$1,234';
      const spy = vi.spyOn(input, 'updateInput');
      component.onInputAmount();
      expect(spy).toHaveBeenCalledWith(-1234, undefined, 'insert', undefined);
    });
  });

  describe('loan repayment', () => {
    const transaction = getTestTransactionByType(ScheduleATransactionTypes.LOAN_RECEIVED_FROM_BANK_RECEIPT);
    transaction.loan_id = 'test';

    beforeEach(() => {
      host.transaction = transaction;
      host.templateMap = transaction.transactionType.templateMap;
      fixture.detectChanges();
    });

    it('should not allow memo item selection for loan repayment', () => {
      const dateFormControl = component.form.get(component.templateMap.date);
      const validDate: Date = new Date('May 26, 22 20:17:40 GMT+00:00');
      component.form.patchValue({
        [transaction.transactionType.templateMap.date]: validDate,
      });
      expect(dateFormControl?.invalid).toBe(false);
      const invalidDate: Date = new Date('May 26, 20 20:17:40 GMT+00:00');
      component.form.patchValue({
        [transaction.transactionType.templateMap.date]: invalidDate,
      });
      fixture.detectChanges();
      expect(dateFormControl?.invalid).toBe(true);

      const msg = dateFormControl?.errors?.['invaliddate'].msg;
      expect(msg).toEqual('Date must fall within the report date range.');
    });
  });
});
