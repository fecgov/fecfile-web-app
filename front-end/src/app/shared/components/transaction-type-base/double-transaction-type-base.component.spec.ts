/* eslint-disable @typescript-eslint/no-explicit-any */
import { DatePipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { ROUTES } from 'app/routes';
import { CandidateOfficeTypes, Contact, ContactTypes } from 'app/shared/models/contact.model';
import { SchATransaction, ScheduleATransactionTypes } from 'app/shared/models/scha-transaction.model';
import { ScheduleBTransactionTypes } from 'app/shared/models/schb-transaction.model';
import {
  NavigationAction,
  NavigationDestination,
  NavigationEvent,
} from 'app/shared/models/transaction-navigation-controls.model';
import { FecDatePipe } from 'app/shared/pipes/fec-date.pipe';
import { ReportService } from 'app/shared/services/report.service';
import { TransactionService } from 'app/shared/services/transaction.service';
import { getTestTransactionByType, testMockStore } from 'app/shared/utils/unit-test.utils';
import { Confirmation, ConfirmationService, MessageService, SelectItem } from 'primeng/api';
import { TransactionType } from '../../models/transaction-type.model';
import { TransactionContactUtils } from './transaction-contact.utils';
import { ConfirmationWrapperService } from 'app/shared/services/confirmation-wrapper.service';
import { DoubleTransactionDetailComponent } from 'app/reports/transactions/double-transaction-detail/double-transaction-detail.component';
import { Component, provideZoneChangeDetection, viewChild } from '@angular/core';
import { Form3X, Transaction } from 'app/shared/models';
import { Form24Service } from 'app/shared/services/form-24.service';

@Component({
  imports: [DoubleTransactionDetailComponent],
  standalone: true,
  template: `<app-double-transaction-detail [transaction]="transaction" />`,
})
class TestHostComponent {
  component = viewChild.required(DoubleTransactionDetailComponent);
  transaction?: Transaction;
}

describe('DoubleTransactionTypeBaseComponent', () => {
  let component: DoubleTransactionDetailComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let testConfirmationService: ConfirmationService;
  let transactionService: TransactionService;
  let reportService: ReportService<Form3X>;
  let testRouter: Router;
  let testTransaction: Transaction;

  beforeAll(async () => {
    await import(`fecfile-validate/fecfile_validate_js/dist/CONDUIT_EARMARKS.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/CONDUIT_EARMARK_OUTS.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/PAC_EARMARK_MEMO.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/PAC_EARMARK_RECEIPT.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/Contact_Committee.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/Text.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/IN_KIND_CONTRIBUTION_FROM_CANDIDATE.validator`);
    await import(`fecfile-validate/fecfile_validate_js/dist/IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE.validator`);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoubleTransactionDetailComponent],
      providers: [
        provideZoneChangeDetection(),
        provideMockStore(testMockStore()),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(ROUTES),
        DatePipe,
        MessageService,
        FormBuilder,
        TransactionService,
        ConfirmationService,
        ConfirmationWrapperService,
        FecDatePipe,
        ReportService,
        Form24Service,
        TransactionService,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    const contact = new Contact();
    contact.name = 'Name';
    testTransaction = getTestTransactionByType(ScheduleATransactionTypes.PAC_EARMARK_RECEIPT) as SchATransaction;
    testTransaction.contact_1 = contact;
    testTransaction.report_ids = ['123'];
    testTransaction.children = [
      getTestTransactionByType(ScheduleATransactionTypes.PAC_EARMARK_MEMO) as SchATransaction,
    ];

    testRouter = TestBed.inject(Router);
    transactionService = TestBed.inject(TransactionService);
    reportService = TestBed.inject(ReportService<Form3X>);
    vi.spyOn(reportService, 'isEditable').mockReturnValue(true);
    testConfirmationService = TestBed.inject(ConfirmationService);
    vi.spyOn(testConfirmationService, 'confirm').mockImplementation((confirmation: Confirmation) => {
      if (confirmation.accept) return confirmation?.accept();
    });

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    host.transaction = testTransaction;
    component = host.component();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('init', () => {
    it.each([
      {
        scenario: 'no transaction',
        expectedError: 'FECfile+: Template map not found for transaction component',
        setup: () => (component.transaction = undefined),
      },
      {
        scenario: 'no child transaction',
        expectedError: 'FECfile+: Child transaction not found for double-entry transaction form',
        setup: () => vi.spyOn(component, 'getChildTransaction').mockReturnValue(undefined),
      },
      {
        scenario: 'child transaction has no template map',
        expectedError: 'FECfile+: Template map not found for double transaction double-entry transaction form',
        setup: () => {
          vi.spyOn(component, 'getChildTransaction').mockImplementation(() => {
            const transaction = testTransaction.children?.[0] as SchATransaction;
            transaction.transactionType = undefined as unknown as TransactionType;
            return transaction;
          });
        },
      },
    ])('should throw an error when $scenario', ({ setup, expectedError }) => {
      setup();
      expect(() => component.ngOnInit()).toThrow(expectedError);
    });
  });

  it("should set the child transaction's contact when its shared with the parent", () => {
    host.transaction!.children[0].transactionType.useParentContact = true;

    const contact = new Contact();
    contact.name = 'Name';
    host.transaction!.contact_1 = contact;

    const selectContact: SelectItem<Contact> = {
      value: contact,
    };
    fixture.detectChanges();
    component.updateFormWithPrimaryContact(selectContact);
    expect(component.childTransaction?.contact_1?.name).toEqual('Name');
  });

  it.skip("should auto-generate the child transaction's purpose description", () => {
    const trans: SchATransaction = getTestTransactionByType(
      ScheduleATransactionTypes.CONDUIT_EARMARK_RECEIPT_DEPOSITED,
    ) as SchATransaction;
    trans.entity_type = ContactTypes.INDIVIDUAL;
    const childTransaction = getTestTransactionByType(ScheduleBTransactionTypes.CONDUIT_EARMARK_OUT_DEPOSITED);
    host.transaction = trans;
    vi.spyOn(component, 'getChildTransaction').mockImplementation(() => {
      childTransaction.parent_transaction = component.transaction;
      return childTransaction;
    });
    component.ngOnInit();

    expect(component.childTransaction?.parent_transaction).toBeTruthy();
    component.form.get(component.templateMap.first_name)?.setValue('First');
    component.form.get(component.templateMap.last_name)?.setValue('Last');

    expect(component.childForm.get(component.childTemplateMap.purpose_description)?.value).toEqual(
      'Earmarked from First Last',
    );
  });

  it('should push changes in the parent to the child for inherited fields', () => {
    host.transaction = getTestTransactionByType(ScheduleATransactionTypes.CONDUIT_EARMARK_RECEIPT);
    host.transaction.children = [getTestTransactionByType(ScheduleBTransactionTypes.CONDUIT_EARMARK_OUT_DEPOSITED)];
    vi.spyOn(component, 'getChildTransaction').mockReturnValue(
      getTestTransactionByType(ScheduleBTransactionTypes.CONDUIT_EARMARK_OUT_DEPOSITED),
    );
    component.ngOnInit();
    expect(component.childTransaction?.transactionType?.getInheritedFields(component.childTransaction)).toContainEqual(
      'amount',
    );
    component.childForm.get(component.childTemplateMap.amount)?.setValue(0);
    component.form.get(component.templateMap.amount)?.setValue(250);
    expect(component.childForm.get(component.childTemplateMap.amount)?.value).toEqual(250);
  });

  it('should initialize and refresh the candidate in-kind child purpose description', () => {
    const parent = getTestTransactionByType(
      ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE,
    ) as SchATransaction;
    parent.contribution_purpose_descrip = 'Candidate In-kind: Dinner event';
    parent.children = [getTestTransactionByType(ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE)];
    component.transaction = parent;
    component.ngOnInit();

    expect(component.childForm.get(component.childTemplateMap.purpose_description)?.value).toBe(
      'Candidate In-kind: Dinner event (Memo entries do not meet itemization threshold)',
    );

    component.form.get(component.templateMap.purpose_description)?.setValue('Candidate In-kind: Community fundraiser');
    expect(component.childForm.get(component.childTemplateMap.purpose_description)?.value).toBe(
      'Candidate In-kind: Community fundraiser (Memo entries do not meet itemization threshold)',
    );
  });

  it('preserves the selected candidate office on both contacts sent to the API', async () => {
    const parent = getTestTransactionByType(ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE);
    parent.id = undefined;
    parent.children = [getTestTransactionByType(ScheduleBTransactionTypes.IN_KIND_OUT_CONTRIBUTION_FROM_CANDIDATE)];
    component.transaction = parent;
    component.ngOnInit();

    const office = { candidate_office: CandidateOfficeTypes.HOUSE, candidate_state: 'VA', candidate_district: '07' };
    const contact = Object.assign(new Contact(), office, { type: ContactTypes.CANDIDATE, candidate_id: 'H0VA07000' });
    component.updateFormWithPrimaryContact({ value: contact });
    const create = vi.spyOn(transactionService, 'create').mockResolvedValue(parent);
    vi.spyOn(testRouter, 'navigateByUrl').mockResolvedValue(true);

    await component.submit(new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, parent));

    const [payload] = create.mock.calls[0];
    expect(payload.contact_1).toMatchObject(office);
    expect(payload.children[0].contact_1).toMatchObject(office);
  });

  it('should save a parent and child transaction', async () => {
    const apiPostSpy = vi.spyOn(transactionService, 'create').mockReturnValue(Promise.resolve(testTransaction));
    vi.spyOn(testRouter, 'navigateByUrl').mockImplementation(() => Promise.resolve(true));
    testTransaction.id = undefined;
    if (testTransaction.children) {
      component.childTransaction = testTransaction.children[0];
      component.childTransaction.parent_transaction = component.transaction;
    }

    const navEvent = new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, component.transaction);

    // Save valid form values
    component.form.patchValue({
      entity_type: 'COM',
      contributor_organization_name: 'org222 name',
      contributor_middle_name: '',
      contributor_prefix: '',
      contributor_suffix: '',
      contributor_street_1: 'street1',
      contributor_street_2: '',
      contributor_city: 'city',
      contributor_state: 'DC',
      contributor_zip: '20001',
      contributor_employer: 'emp',
      contributor_occupation: 'occ',
      contribution_date: new Date(2023, 6, 12),
      contribution_amount: 5,
      contribution_aggregate: 200,
      contribution_purpose_descrip: 'individual',
      donor_committee_fec_id: 'C12345678',
      donor_committee_name: 'name',
      memo_code: '',
      text4000: '',
    });
    Object.keys(component.form.controls).forEach((key) => {
      component.form.get(key)?.updateValueAndValidity();
    });
    component.childForm.patchValue({
      entity_type: 'IND',
      contributor_organization_name: 'zzzz',
      contributor_last_name: 'fname',
      contributor_first_name: 'lname',
      contributor_middle_name: '',
      contributor_prefix: '',
      contributor_suffix: '',
      contributor_street_1: 'street1',
      contributor_street_2: '',
      contributor_city: 'city',
      contributor_state: 'DC',
      contributor_zip: '20001',
      contributor_employer: 'emp',
      contributor_occupation: 'occ',
      contribution_date: new Date(2023, 6, 12),
      contribution_amount: 5,
      contribution_aggregate: 200,
      contribution_purpose_descrip: 'individual',
      memo_code: true,
      text4000: '',
    });
    Object.keys(component.childForm.controls).forEach((key) => {
      component.childForm.get(key)?.updateValueAndValidity();
    });

    await component.submit(navEvent);
    expect(apiPostSpy).toHaveBeenCalledTimes(1);
  });

  describe('save', () => {
    it('should bail out if transactions are invalid', async () => {
      component.transaction = undefined;
      try {
        await component.submitForm(
          new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, component.transaction),
        );
      } catch (error: any) {
        expect(error.message).toBe('FECfile+: No transactions submitted for double-entry transaction form.');
      }
    });
  });

  describe('getConfirmations()', () => {
    it.each([
      { scenario: 'child transaction is missing', setup: () => (component.childTransaction = undefined) },
      { scenario: 'parent transaction is missing', setup: () => (component.transaction = undefined) },
    ])('should return false when $scenario', async ({ setup }) => {
      setup();
      await expect(component.getConfirmations()).resolves.toBe(false);
    });

    it('should confirm with user', async () => {
      const confirmSpy = vi.spyOn(component.confirmationService, 'confirmWithUser').mockResolvedValue(true);

      await component.getConfirmations();

      expect(confirmSpy).toHaveBeenCalled();
    });
  });

  describe('childUpdateFormWithPrimaryContact', () => {
    it('should throw an error if no child transaction', () => {
      vi.spyOn(TransactionContactUtils, 'updateFormWithPrimaryContact').mockImplementation(() => {});
      component.childTransaction = undefined;
      expect(() => component.childUpdateFormWithPrimaryContact({ value: new Contact() })).toThrow(
        'FECfile+: Missing child transaction.',
      );
    });

    it('should call updateInheritedFields', () => {
      const updateInheritedFieldsSpy = vi.spyOn(component, 'updateInheritedFields');
      vi.spyOn(TransactionContactUtils, 'updateFormWithPrimaryContact').mockImplementation(() => {});
      component.childUpdateFormWithPrimaryContact({ value: new Contact() });
      expect(updateInheritedFieldsSpy).toHaveBeenCalledTimes(1);
    });
  });
});
