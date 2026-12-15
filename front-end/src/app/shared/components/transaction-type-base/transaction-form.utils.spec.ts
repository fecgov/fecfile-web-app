import { FormGroup } from '@angular/forms';
import { ReportTypes } from 'app/shared/models/reports/report.model';
import { SchATransaction, ScheduleATransactionTypes } from 'app/shared/models/scha-transaction.model';
import { SchBTransaction, ScheduleBTransactionTypes } from 'app/shared/models/schb-transaction.model';
import { AggregationGroups } from 'app/shared/models/transaction.model';
import { Contact, ContactTypes } from 'app/shared/models/contact.model';
import { ContactService } from 'app/shared/services/contact.service';
import { TransactionFormUtils } from './transaction-form.utils';
import { TransactionTypeBaseComponent } from './transaction-type-base.component';
import { SchETransaction, ScheduleETransactionTypes } from 'app/shared/models/sche-transaction.model';
import { SubscriptionFormControl } from 'app/shared/utils/subscription-form-control';
import { ScheduleFTransactionTypes, SchFTransaction } from 'app/shared/models/schf-transaction.model';
import { Subject, of } from 'rxjs';
import { getTestTransactionByType } from 'app/shared/utils/unit-test.utils';
import {
  blankCandidateOfficeModel,
  CandidateOfficeModel,
} from '../signal-form/candidate-office-form/candidate-office-form.component';
import { signal } from '@angular/core';

describe('FormUtils', () => {
  const t = new TransactionFormUtils();

  it('should be truthy', () => {
    expect(t).toBeTruthy();
  });

  it('should add the amount for not-refunds', () => {
    const form = new FormGroup({
      contribution_amount: new SubscriptionFormControl(),
      contribution_aggregate: new SubscriptionFormControl(),
      expenditure_amount: new SubscriptionFormControl(),
    });

    const transaction = SchATransaction.fromJSON({
      transaction_type_identifier: ScheduleATransactionTypes.TRIBAL_NATIONAL_PARTY_CONVENTION_ACCOUNT,
      aggregation_group: AggregationGroups.NATIONAL_PARTY_CONVENTION_ACCOUNT,
      contribution_amount: 50,
    });

    TransactionFormUtils.updateAggregate(
      form,
      'aggregate',
      transaction.transactionType.templateMap,
      transaction,
      100,
      transaction.contribution_amount as number,
    );

    const aggregateFormControl = form.get('contribution_aggregate') as SubscriptionFormControl;
    expect(aggregateFormControl.value).toEqual(150);
  });

  it('should add the amount for refunds', () => {
    const form = new FormGroup(
      {
        contribution_amount: new SubscriptionFormControl(),
        aggregate_amount: new SubscriptionFormControl(),
        expenditure_amount: new SubscriptionFormControl(),
      },
      { updateOn: 'blur' },
    );

    const transaction = SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.TRIBAL_REFUND_NP_CONVENTION_ACCOUNT,
      aggregation_group: AggregationGroups.NATIONAL_PARTY_CONVENTION_ACCOUNT,
      expenditure_amount: 50,
    });

    TransactionFormUtils.updateAggregate(
      form,
      'aggregate',
      transaction.transactionType.templateMap,
      transaction,
      100,
      transaction.expenditure_amount as number,
    );

    const aggregateFormControl = form.get('aggregate_amount') as SubscriptionFormControl;
    expect(aggregateFormControl.value).toEqual(50);
  });

  it('should initialize Schedule A aggregate_amount as null and Schedule B as 0', () => {
    const formA = new FormGroup({
      entity_type: new SubscriptionFormControl(),
      contribution_aggregate: new SubscriptionFormControl(),
      memo_code: new SubscriptionFormControl(),
      contribution_purpose_descrip: new SubscriptionFormControl(),
    });

    const transactionA = getTestTransactionByType(ScheduleATransactionTypes.INDIVIDUAL_RECEIPT);
    TransactionFormUtils.resetForm(
      formA,
      transactionA,
      [{ label: 'Individual', value: ContactTypes.INDIVIDUAL }],
      undefined,
    );
    const aggregateFormControlA = formA.get('contribution_aggregate') as SubscriptionFormControl;
    expect(aggregateFormControlA.value).toBeNull();

    const formB = new FormGroup({
      entity_type: new SubscriptionFormControl(),
      aggregate_amount: new SubscriptionFormControl(),
      memo_code: new SubscriptionFormControl(),
      expenditure_purpose_descrip: new SubscriptionFormControl(),
    });

    const transactionB = SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.OTHER_DISBURSEMENT,
      report_ids: ['1'],
    });

    TransactionFormUtils.resetForm(
      formB,
      transactionB,
      [{ label: 'Organization', value: ContactTypes.ORGANIZATION }],
      undefined,
    );

    const aggregateFormControlB = formB.get('aggregate_amount') as SubscriptionFormControl;
    expect(aggregateFormControlB.value).toEqual(0);
  });

  it('hydrates primary candidate contact fields when editing a transaction', async () => {
    const transaction = getTestTransactionByType(
      ScheduleATransactionTypes.CONTRIBUTION_FROM_CANDIDATE,
    ) as SchATransaction;
    transaction.id = 'transaction-id';
    transaction.entity_type = ContactTypes.CANDIDATE;
    transaction.contact_1 = Contact.fromJSON({
      type: ContactTypes.CANDIDATE,
      candidate_id: 'C12345678',
      last_name: 'Candidate',
      first_name: 'Pat',
      middle_name: 'Q',
      prefix: 'Dr',
      suffix: 'Jr',
      candidate_office: 'S',
      candidate_state: 'NY',
      candidate_district: '12',
    });
    const form = new FormGroup(
      Object.fromEntries(
        transaction.transactionType.getFormControlNames().map((field) => [field, new SubscriptionFormControl()]),
      ),
    );
    const component = {
      destroy$: new Subject<void>(),
      candidateOfficeModel: signal<CandidateOfficeModel>(blankCandidateOfficeModel()),
    } as TransactionTypeBaseComponent;
    const contactService = {
      getFecIdValidator: () => () => of(null),
    } as unknown as ContactService;

    await TransactionFormUtils.onInit(component, form, transaction, {}, contactService, false);

    expect(form.get('donor_candidate_fec_id')?.value).toBe('C12345678');
    expect(form.get('donor_candidate_last_name')?.value).toBe('Candidate');
    expect(form.get('donor_candidate_first_name')?.value).toBe('Pat');
    expect(form.get('donor_candidate_middle_name')?.value).toBe('Q');
    expect(form.get('donor_candidate_prefix')?.value).toBe('Dr');
    expect(form.get('donor_candidate_suffix')?.value).toBe('Jr');
    expect(component.candidateOfficeModel().candidate_office).toBe('S');
    expect(component.candidateOfficeModel().candidate_state).toBe('NY');
    expect(component.candidateOfficeModel().candidate_district).toBe('12');
  });

  it('system-generates Void purpose for REFUND_PAC_CONTRIBUTION_VOID on F3 only and preserves F3X purpose', () => {
    const transaction = SchBTransaction.fromJSON({
      transaction_type_identifier: ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID,
      expenditure_purpose_descrip: 'Custom F3X reason',
    });

    const f3Form = new FormGroup({
      entity_type: new SubscriptionFormControl(),
      aggregate_amount: new SubscriptionFormControl(),
      memo_code: new SubscriptionFormControl(),
      expenditure_purpose_descrip: new SubscriptionFormControl(),
    });
    TransactionFormUtils.resetForm(
      f3Form,
      transaction,
      [{ label: 'Committee', value: ContactTypes.COMMITTEE }],
      undefined,
      ReportTypes.F3,
    );
    expect(f3Form.get('expenditure_purpose_descrip')?.value).toBe('Void');

    f3Form.get('expenditure_purpose_descrip')?.setValue('Other');
    TransactionFormUtils.patchMemoText(transaction, f3Form, ReportTypes.F3);
    expect(f3Form.get('expenditure_purpose_descrip')?.value).toBe('Void');

    const f3xForm = new FormGroup({
      entity_type: new SubscriptionFormControl(),
      aggregate_amount: new SubscriptionFormControl(),
      memo_code: new SubscriptionFormControl(),
      expenditure_purpose_descrip: new SubscriptionFormControl(),
    });
    TransactionFormUtils.resetForm(
      f3xForm,
      transaction,
      [{ label: 'Committee', value: ContactTypes.COMMITTEE }],
      undefined,
      ReportTypes.F3X,
    );
    expect(f3xForm.get('expenditure_purpose_descrip')?.value).toBe('');

    f3xForm.patchValue({ expenditure_purpose_descrip: 'Custom F3X reason' });
    TransactionFormUtils.patchMemoText(transaction, f3xForm, ReportTypes.F3X);
    expect(f3xForm.get('expenditure_purpose_descrip')?.value).toBe('Custom F3X reason');
  });
});

it('should add the amount for calendar YTD', () => {
  const form = new FormGroup(
    {
      expenditure_amount: new SubscriptionFormControl(),
      calendar_ytd_per_election_office: new SubscriptionFormControl(),
    },
    { updateOn: 'blur' },
  );

  const transaction = SchETransaction.fromJSON({
    transaction_type_identifier: ScheduleETransactionTypes.INDEPENDENT_EXPENDITURE,
    aggregation_group: AggregationGroups.INDEPENDENT_EXPENDITURE,
    expenditure_amount: 50,
  });

  TransactionFormUtils.updateAggregate(
    form,
    'calendar_ytd',
    transaction.transactionType.templateMap,
    transaction,
    100,
    transaction.expenditure_amount as number,
  );

  const calendarYTDFormControl = form.get('calendar_ytd_per_election_office') as SubscriptionFormControl;
  expect(calendarYTDFormControl.value).toEqual(150);
});

it('should add the amount for payee candidate YTD', () => {
  const form = new FormGroup(
    {
      expenditure_amount: new SubscriptionFormControl(),
      aggregate_general_elec_expended: new SubscriptionFormControl(),
    },
    { updateOn: 'blur' },
  );

  const transaction = SchFTransaction.fromJSON({
    transaction_type_identifier: ScheduleFTransactionTypes.COORDINATED_PARTY_EXPENDITURE,
    aggregation_group: AggregationGroups.COORDINATED_PARTY_EXPENDITURES,
    expenditure_amount: 50,
  });

  TransactionFormUtils.updateAggregate(
    form,
    'aggregate_general_elec_expended',
    transaction.transactionType.templateMap,
    transaction,
    100,
    transaction.expenditure_amount as number,
  );

  const aggregateFormControl = form.get('aggregate_general_elec_expended') as SubscriptionFormControl;
  expect(aggregateFormControl.value).toEqual(150);
});
