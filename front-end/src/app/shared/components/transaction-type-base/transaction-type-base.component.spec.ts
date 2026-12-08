import type { Mock, MockedObject } from 'vitest';
import { DatePipe } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import {
  NavigationAction,
  NavigationDestination,
  NavigationEvent,
} from 'app/shared/models/transaction-navigation-controls.model';
import { TransactionService } from 'app/shared/services/transaction.service';
import {
  getTestIndividualReceipt,
  getTestTransactionByType,
  testCommitteeAccount,
  testIndependentExpenditure,
  testMockStore,
} from 'app/shared/utils/unit-test.utils';
import { Confirmation, ConfirmationService, MessageService, SelectItem } from 'primeng/api';
import { firstValueFrom, of, Subject } from 'rxjs';
import { SchATransaction, ScheduleATransactionTypes } from '../../models/scha-transaction.model';
import { TransactionTypeBaseComponent } from './transaction-type-base.component';
import { TransactionDetailComponent } from 'app/reports/transactions/transaction-detail/transaction-detail.component';
import { FecDatePipe } from 'app/shared/pipes/fec-date.pipe';
import { ScheduleBTransactionTypes } from 'app/shared/models/schb-transaction.model';
import { Contact, ContactTypes } from '../../models/contact.model';
import { ContactIdMapType, TransactionContactUtils } from './transaction-contact.utils';
import { TransactionFormUtils } from './transaction-form.utils';
import { TransactionTemplateMapType, TransactionType } from '../../models/transaction-type.model';
import { ActivatedRoute, NavigationBehaviorOptions, Router } from '@angular/router';
import { AggregationGroups, Transaction } from '../../models/transaction.model';
import { SubscriptionFormControl } from 'app/shared/utils/subscription-form-control';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ScheduleETransactionTypes, SchETransaction } from 'app/shared/models/sche-transaction.model';
import { ConfirmationWrapperService } from 'app/shared/services/confirmation-wrapper.service';
import { provideZoneChangeDetection } from '@angular/core';
import { navigationEventSetAction } from 'app/store/navigation-event.actions';
import { singleClickEnableAction } from 'app/store/single-click.actions';

let testTransaction: SchATransaction;

describe('TransactionTypeBaseComponent', () => {
  let component: TransactionTypeBaseComponent;
  let fixture: ComponentFixture<TransactionTypeBaseComponent>;
  let testConfirmationService: ConfirmationService;
  let testwrapperService: ConfirmationWrapperService;

  // spies
  let navigateToSpy: Mock;
  let transactionServiceSpy: MockedObject<TransactionService>;
  let confirmSpy: Mock;
  let createMessageSpy: Mock;
  let messageServiceSpy: MockedObject<MessageService>;

  let navEvent: NavigationEvent;
  const mockRouter = {
    navigateByUrl: vi.fn(),
  };
  let store: MockStore;

  async function testMessage(navEvent: NavigationEvent) {
    await component.navigateTo(navEvent);
    expect(messageServiceSpy.add).toHaveBeenCalledWith({
      severity: 'success',
      summary: 'Successful',
      detail: 'Transaction Saved',
      life: 3000,
    });
  }

  async function testNoMessage(navEvent: NavigationEvent) {
    await component.navigateTo(navEvent);
    expect(messageServiceSpy.add).toHaveBeenCalledTimes(0);
  }

  async function testNavigate(navEvent: NavigationEvent, route: string, options?: NavigationBehaviorOptions) {
    await component.navigateTo(navEvent);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(...[route, options].filter(Boolean));
  }

  beforeAll(async () => {
    await import(`fecfile-validate/fecfile_validate_js/dist/INDIVIDUAL_RECEIPT.validator`);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionDetailComponent],
      providers: [
        provideMockStore(testMockStore()),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideZoneChangeDetection(),
        DatePipe,
        { provide: Router, useValue: mockRouter },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: { reportId: '999' } },
          },
        },
        {
          provide: MessageService,
          useValue: {
            add: vi
              .fn()
              .mockName('MessageService.add')
              .mockReturnValue(() => undefined),
          },
        },
        FormBuilder,
        {
          provide: TransactionService,
          useValue: {
            update: vi.fn().mockName('TransactionService.update').mockReturnValue(of(undefined)),
            create: vi.fn().mockName('TransactionService.create').mockReturnValue(of(undefined)),
            getPreviousEntityAggregate: vi
              .fn()
              .mockName('TransactionService.getPreviousEntityAggregate')
              .mockReturnValue(Promise.resolve(undefined)),
          },
        },
        ConfirmationService,
        FecDatePipe,
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);

    transactionServiceSpy = TestBed.inject(TransactionService) as MockedObject<TransactionService>;
    testConfirmationService = TestBed.inject(ConfirmationService);
    testwrapperService = TestBed.inject(ConfirmationWrapperService);
    messageServiceSpy = TestBed.inject(MessageService) as MockedObject<MessageService>;
    testTransaction = getTestIndividualReceipt();
    fixture = TestBed.createComponent(TransactionDetailComponent);
    component = fixture.componentInstance;
    component.transaction = testTransaction;
    component.contactIdMap = { contact_1: new Subject(), contact_2: new Subject(), contact_3: new Subject() };

    navigateToSpy = vi.spyOn(component, 'navigateTo');
    confirmSpy = vi.spyOn(testConfirmationService, 'confirm');
    createMessageSpy = vi.spyOn(testwrapperService, 'getCreateTransactionContactConfirmationMessage');
  });

  describe('init', () => {
    it('should initialize Individual Receipt', () => {
      fixture.detectChanges();
      expect(component).toBeTruthy();
      expect(component.transactionType?.title).toBe('Individual Receipt');
    });

    it('should throw an error if the transaction template map is unavailable', async () => {
      component.transaction = undefined;
      try {
        fixture.detectChanges();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        expect(err.message).toBe('FECfile+: Template map not found for transaction component');
      }
    });

    it('should set the contact type options', () => {
      fixture.detectChanges();
      expect(component.contactTypeOptions).toContainEqual({ label: 'Individual', value: ContactTypes.INDIVIDUAL });
      expect(component.contactTypeOptions).toHaveLength(1);
    });

    it('should pre-populate clone-like transactions without an id', () => {
      component.transaction = getTestIndividualReceipt();
      component.transaction.id = undefined;

      fixture.detectChanges();

      expect(component.form.get('contribution_amount')?.value).toBe('202.2');
      expect(component.form.get('contribution_date')?.value?.toISOString().slice(0, 10)).toBe('2022-02-02');
      expect(component.form.get('entity_type')?.value).toBe(ContactTypes.INDIVIDUAL);
      expect(component.form.get('text4000')?.value).toBe('Memo!');
    });
  });

  it('positive contribution_amount values should be overridden when the schema requires a negative value', async () => {
    component.transaction = getTestTransactionByType(ScheduleATransactionTypes.RETURNED_BOUNCED_RECEIPT_INDIVIDUAL);
    fixture.detectChanges();

    component.form.patchValue({ contribution_amount: 2 });
    expect(component.form.get('contribution_amount')?.value).toBe(-2);
  });

  it('inherited fields should use the parent transaction to initialize the form values', async () => {
    component.transaction = getTestTransactionByType(ScheduleBTransactionTypes.LOAN_REPAYMENT_MADE);
    component.transaction.parent_transaction = getTestIndividualReceipt();
    if (component.transaction.parent_transaction.contact_1)
      component.transaction.parent_transaction.contact_1.street_1 = 'Parent Street 1';
    fixture.detectChanges();
    expect(component.transaction.contact_1?.street_1).toBe('Parent Street 1');
    expect(component.transaction.contact_1_id).toBe('testId');
  });

  it('should not inherit a parent contact type that the transaction does not allow', () => {
    const memo = getTestTransactionByType(ScheduleATransactionTypes.INDIVIDUAL_AC_TRANSFER_MEMO) as SchATransaction;
    memo.id = undefined;
    const parent = getTestTransactionByType(ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER) as SchATransaction;
    const parentContact = new Contact();
    parentContact.id = 'committee-contact-id';
    parentContact.type = ContactTypes.COMMITTEE;
    parent.contact_1 = parentContact;
    parent.contact_1_id = parentContact.id;
    parent.election_code = 'P2024';
    memo.parent_transaction = parent;
    component.transaction = memo;

    fixture.detectChanges();

    expect(component.transaction?.contact_1).toBeUndefined();
    expect(component.form.get('entity_type')?.value).toBe(ContactTypes.INDIVIDUAL);
    expect(component.form.get('election_code')?.value).toBe('P2024');
    expect(component.form.get('election_code')?.disabled).toBe(true);
  });

  it('should not trigger effect if NavigationEvent has no transaction', async () => {
    const handleNavSpy = vi.spyOn(component, 'handleNavigate').mockResolvedValue();
    const navEvent = new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST);
    store.dispatch(navigationEventSetAction(navEvent));
    fixture.detectChanges();
    await Promise.resolve();

    expect(handleNavSpy).toHaveBeenCalledTimes(0);
  });

  describe('save', () => {
    beforeEach(() => {
      navEvent = new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, component.transaction);
    });

    it('should update contacts form if there is a transaction', async () => {
      component.ngOnInit();
      const contactSpy = vi.spyOn(TransactionContactUtils, 'updateContactsWithForm');
      await component.submitForm(navEvent);
      expect(contactSpy).toHaveBeenCalled();
    });

    it('should stop processing and throw an error if there is no transaction', async () => {
      component.transaction = undefined;
      await expect(component.submitForm(navEvent)).rejects.toThrow(
        'FECfile+: No transactions submitted for single-entry transaction form.',
      );
    });
  });

  describe('processPayload', () => {
    beforeEach(() => {
      navEvent = new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, component.transaction);
    });

    it('should update data and then set processing to false', async () => {
      fixture.detectChanges();
      const payload = TransactionFormUtils.getPayloadTransaction(
        component.transaction,
        '999',
        component.form,
        component.formProperties,
        component.templateMap,
        component.candidateOfficeModel(),
      );
      await component.processPayload(payload, navEvent);
      expect(transactionServiceSpy.update).toHaveBeenCalled();
      expect(navigateToSpy).toHaveBeenCalled();
    });

    it('should set processing to false if no transaction type identifier on payload', () => {
      component.form.addControl('linkedF3xId', new SubscriptionFormControl());
      component.form.get('linkedF3xId')?.setValue('321');

      const payload = TransactionFormUtils.getPayloadTransaction(
        component.transaction,
        '999',
        component.form,
        component.formProperties,
        component.templateMap,
        component.candidateOfficeModel(),
      );
      expect(payload.report_ids?.length).toEqual(2);
      expect(payload.report_ids?.includes('321')).toBe(true);
    });
  });

  describe('confirmWithUser', () => {
    it('should throw an error if no template map', async () => {
      const contactConfig = component.transaction!.transactionType?.contactConfig;
      component.transaction!.transactionType = {} as TransactionType;
      await expect(
        testwrapperService.confirmWithUser(component.form, {
          contactConfig,
          getContact: component.getContact.bind(this),
          getTemplateMap: component.getTemplateMap.bind(this),
          transaction: component.transaction,
        }),
      ).rejects.toThrow('FECfile+: Cannot find template map when confirming transaction');
    });

    it('should return without confirmation if using parent and contact_1', async () => {
      if (!component.transaction) throw new Error('Bad test');
      const payload = TransactionFormUtils.getPayloadTransaction(
        component.transaction,
        '999',
        component.form,
        component.formProperties,
        component.templateMap,
        component.candidateOfficeModel(),
      );
      expect(Object.keys(component.transaction.transactionType.contactConfig)[0]).toEqual('contact_1');
      payload.transactionType.useParentContact = true;
      testwrapperService.confirmWithUser(component.form, {
        contactConfig: component.transaction.transactionType?.contactConfig ?? {},
        getContact: component.getContact.bind(this),
        getTemplateMap: component.getTemplateMap.bind(this),
        transaction: component.transaction,
      });
      expect(confirmSpy).toHaveBeenCalledTimes(0);
    });

    it('should generate confirm message if there is no contact id', () => {
      if (!component.transaction) throw new Error('Bad test');
      confirmSpy.mockImplementation((confirmation: Confirmation) => {
        if (confirmation.accept) return confirmation?.accept();
      });
      (component.transaction['contact_1' as keyof Transaction] as Contact).id = undefined;

      testwrapperService.confirmWithUser(component.form, {
        contactConfig: component.transaction.transactionType?.contactConfig ?? {},
        getContact: component.getContact.bind(this),
        getTemplateMap: component.getTemplateMap.bind(this),
        transaction: component.transaction,
      });
      expect(createMessageSpy).toHaveBeenCalled();
    });
  });

  it('should route and reenable single-click if the navigation event is not a save event', async () => {
    navigateToSpy.mockResolvedValue(true);
    const dispatchSpy = vi.spyOn(store, 'dispatch');
    const navEvent = new NavigationEvent(NavigationAction.CANCEL);
    await component.handleNavigate(navEvent);

    expect(navigateToSpy).toHaveBeenCalled();
    expect(confirmSpy).toHaveBeenCalledTimes(0);
    expect(dispatchSpy).toHaveBeenCalledWith(singleClickEnableAction());
  });

  describe('save navigation', () => {
    beforeEach(() => {
      navEvent = new NavigationEvent(NavigationAction.SAVE, NavigationDestination.LIST, component.transaction);
    });

    it('should exit if form is invalid', async () => {
      component.form.addControl('test', new FormControl(null, Validators.required));
      await component.handleNavigate(navEvent);
      expect(navigateToSpy).toHaveBeenCalledTimes(0);
    });

    it('should exit if transaction is missing', async () => {
      expect(component.form.invalid).toBeFalsy();
      component.transaction = undefined;
      await component.handleNavigate(navEvent);
      expect(navigateToSpy).toHaveBeenCalledTimes(0);
    });

    it('should confirm with user before proceeding', async () => {
      confirmSpy.mockImplementation((confirmation: Confirmation) => {
        if (confirmation.accept) return confirmation?.accept();
      });
      fixture.detectChanges();
      await component.handleNavigate(navEvent);
      expect(confirmSpy).toHaveBeenCalled();
    });

    it('should stop processing if user rejects', async () => {
      fixture.detectChanges();
      confirmSpy.mockImplementation((confirmation: Confirmation) => {
        if (confirmation.reject) return confirmation?.reject();
      });
      await component.handleNavigate(navEvent);
      expect(transactionServiceSpy.update).toHaveBeenCalledTimes(0);
    });

    it('should reenable single-click if confirmation handling fails', async () => {
      fixture.detectChanges();
      const dispatchSpy = vi.spyOn(store, 'dispatch');
      vi.spyOn(component, 'getConfirmations').mockRejectedValue(new Error('Confirmation failed'));

      await expect(component.handleNavigate(navEvent)).rejects.toThrow('Confirmation failed');

      expect(dispatchSpy).toHaveBeenCalledWith(singleClickEnableAction());
    });

    it('should save on confirmation', async () => {
      fixture.detectChanges();
      if (component.transaction) transactionServiceSpy.update.mockReturnValue(Promise.resolve(component.transaction));
      confirmSpy.mockImplementation((confirmation: Confirmation) => {
        if (confirmation.accept) return confirmation?.accept();
      });
      expect(component.form.invalid).toBe(false);
      await component.handleNavigate(navEvent);

      expect(transactionServiceSpy.update).toHaveBeenCalled();
      expect(navigateToSpy).toHaveBeenCalled();
    });
  });

  describe('navigateTo', () => {
    // ANOTHER //
    describe('NavigationDestination.ANOTHER', () => {
      it('should send success to message service', async () => {
        await testMessage(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.ANOTHER,
            getTestTransactionByType(ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT),
            ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT,
          ),
        );
      });

      it('should route to the same transaction type', async () => {
        const transaction = getTestTransactionByType(ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
        await testNavigate(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.ANOTHER,
            transaction,
            ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
          ),
          '/reports/transactions/report/999/create/PARTNERSHIP_JF_TRANSFER_MEMO',
          { onSameUrlNavigation: 'reload' },
        );
      });
      it('should route to create a sub transaction of the current parent', async () => {
        const transaction = getTestTransactionByType(ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
        transaction.parent_transaction_id = '1';
        await testNavigate(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.ANOTHER,
            transaction,
            ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
          ),
          '/reports/transactions/report/999/list/1/create-sub-transaction/PARTNERSHIP_JF_TRANSFER_MEMO',
          { onSameUrlNavigation: 'reload' },
        );
      });
    });

    // CHILD //
    describe('NavigationDestination.CHILD', () => {
      it('should send success to message service', async () => {
        await testMessage(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.CHILD,
            getTestTransactionByType(ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT),
            ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT,
          ),
        );
      });
      it('should route to child of current transaction if CHILD', async () => {
        const transaction = getTestTransactionByType(ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
        transaction.id = '1';
        await testNavigate(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.CHILD,
            transaction,
            ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO,
          ),
          '/reports/transactions/report/999/list/1/create-sub-transaction/PARTNERSHIP_ATTRIBUTION_JF_TRANSFER_MEMO',
        );
      });
    });

    // PARENT //
    describe('NavigationDestination.PARENT', () => {
      it('should not send success to message service', async () => {
        await testNoMessage(
          new NavigationEvent(
            NavigationAction.CANCEL,
            NavigationDestination.PARENT,
            getTestTransactionByType(ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT),
            ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT,
          ),
        );
      });
      it('should route to the parent if PARENT', async () => {
        const transaction = getTestTransactionByType(ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO);
        transaction.parent_transaction_id = '1';
        await testNavigate(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.PARENT,
            transaction,
            ScheduleATransactionTypes.PARTNERSHIP_JF_TRANSFER_MEMO,
          ),
          '/reports/transactions/report/999/list/1',
        );
      });
    });

    // LIST //
    describe('NavigationDestination.LIST', () => {
      it('should not send success to message service if SAVE', async () => {
        await testMessage(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.LIST,
            getTestTransactionByType(ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT),
            ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT,
          ),
        );
      });
      it('should send success to message service if CANCEL', async () => {
        await testNoMessage(
          new NavigationEvent(
            NavigationAction.CANCEL,
            NavigationDestination.LIST,
            getTestTransactionByType(ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT),
            ScheduleATransactionTypes.BUSINESS_LABOR_NON_CONTRIBUTION_ACCOUNT,
          ),
        );
      });
    });

    describe('NavigationDestination.CLONE', () => {
      it('should route to clone url without resetting url', async () => {
        const resetSpy = vi.spyOn(component, 'resetForm');
        const transaction = getTestTransactionByType(ScheduleATransactionTypes.INDIVIDUAL_RECEIPT);
        transaction.id = '1';
        await testNavigate(
          new NavigationEvent(
            NavigationAction.SAVE,
            NavigationDestination.CLONE,
            transaction,
            ScheduleATransactionTypes.INDIVIDUAL_RECEIPT,
          ),
          '/reports/transactions/report/999/create/INDIVIDUAL_RECEIPT?clone=1',
          { onSameUrlNavigation: 'reload' },
        );
        expect(resetSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('updateFormWithCandidateContact', () => {
    it('should call updateFormWithCandidateContact', () => {
      const spy = vi.spyOn(TransactionContactUtils, 'updateFormWithCandidateContact');
      const selectItem: SelectItem<Contact> = { value: new Contact() };
      component.updateFormWithCandidateContact(selectItem);
      expect(spy).toHaveBeenCalledWith(
        selectItem,
        component.form,
        component.transaction,
        component.contactIdMap['contact_2'],
        component.candidateOfficeModel,
      );
    });
  });

  describe('updateFormWithSecondaryContact', () => {
    it('should call updateFormWithSecondaryContact', () => {
      const spy = vi.spyOn(TransactionContactUtils, 'updateFormWithSecondaryContact');
      const selectItem: SelectItem<Contact> = { value: new Contact() };
      component.updateFormWithSecondaryContact(selectItem);
      expect(spy).toHaveBeenCalledWith(
        selectItem,
        component.form,
        component.transaction,
        component.contactIdMap['contact_2'],
      );
    });
  });

  describe('updateFormWithTertiaryContact', () => {
    it('should call updateFormWithTertiaryContact', () => {
      const spy = vi.spyOn(TransactionContactUtils, 'updateFormWithTertiaryContact');
      const selectItem: SelectItem<Contact> = { value: new Contact() };
      component.updateFormWithTertiaryContact(selectItem);
      expect(spy).toHaveBeenCalledWith(
        selectItem,
        component.form,
        component.transaction,
        component.contactIdMap['contact_3'],
      );
    });
  });

  describe('getMemoHasOptional$', () => {
    it('should return required label if read only', () => {
      fixture.detectChanges();
      if (!component.transactionType) throw new Error('Bad test');
      const spy = vi.spyOn(TransactionFormUtils, 'isMemoCodeReadOnly').mockImplementation(() => {
        return true;
      });
      component.getMemoHasOptional$(component.form, component.transactionType).subscribe((res) => {
        expect(res).toEqual(false);
      });
      expect(spy).toHaveBeenCalled();
    });

    it('should return required label if memo required', () => {
      fixture.detectChanges();
      if (!component.transactionType) throw new Error('Bad test');
      const spy = vi.spyOn(TransactionFormUtils, 'isMemoCodeReadOnly').mockImplementation(() => {
        return false;
      });
      const memo = component.form.get(component.transactionType.templateMap.memo_code);
      if (!memo) throw new Error('missing memo');
      memo.addValidators([Validators.requiredTrue]);
      let result = false;
      component.getMemoHasOptional$(component.form, component.transactionType).subscribe((res) => (result = res));
      memo.setValue('');
      expect(result).toEqual(false);
      expect(spy).toHaveBeenCalled();
    });

    it('should return optional label if memo not required and control is not disabled', async () => {
      fixture.detectChanges();
      if (!component.transactionType) throw new Error('Bad test');
      const memoControl = component.form.get(component.transactionType?.templateMap.memo_code)!;
      memoControl.clearValidators();
      memoControl.enable();
      const spy = vi.spyOn(TransactionFormUtils, 'isMemoCodeReadOnly').mockReturnValue(false);
      const res = await firstValueFrom(component.getMemoHasOptional$(component.form, component.transactionType));
      expect(res).toEqual(true);
      expect(spy).toHaveBeenCalled();
    });

    it('should not return optional label if memo not required and control is disabled', async () => {
      fixture.detectChanges();
      if (!component.transactionType) throw new Error('Bad test');
      const memoControl = component.form.get(component.transactionType?.templateMap.memo_code)!;
      memoControl.clearValidators();
      const spy = vi.spyOn(TransactionFormUtils, 'isMemoCodeReadOnly').mockReturnValue(false);
      const res = await firstValueFrom(component.getMemoHasOptional$(component.form, component.transactionType));
      expect(res).toEqual(false);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('initInheritedFieldsFromParent', () => {
    it('should throw an error when no transaction', () => {
      component.transaction = undefined;
      expect(function () {
        component.initInheritedFieldsFromParent();
      }).toThrow(new Error('FECfile+: No transaction found in initIneheritedFieldsFromParent'));
    });

    it('should inherit only election fields without copying parent contact for election-only inheritance', () => {
      const parent = getTestTransactionByType(
        ScheduleATransactionTypes.PARTNERSHIP_AC_TRANSFER_MEMO,
        ScheduleATransactionTypes.AUTHORIZED_COMMITTEE_TRANSFER,
      ) as SchATransaction;
      parent.contact_1 = Contact.fromJSON({ id: 'org-1', type: ContactTypes.ORGANIZATION, name: 'Test Partnership' });
      parent.contact_1_id = 'org-1';
      parent.election_code = 'O2026';
      parent.election_other_description = 'Special Primary';

      const child = getTestTransactionByType(
        ScheduleATransactionTypes.PARTNERSHIP_ATTRIBUTION_AC_TRANSFER_MEMO,
      ) as SchATransaction;
      child.id = undefined;
      child.contact_1 = undefined;
      child.contact_1_id = undefined;
      child.parent_transaction = parent;

      component.transaction = child;
      component.ngOnInit();

      expect(component.transaction.contact_1).toBeUndefined();
      expect(component.form.get('entity_type')?.value).toBe(ContactTypes.INDIVIDUAL);
      expect(component.form.get('election_code')?.value).toBe('O2026');
      expect(component.form.get('election_code')?.disabled).toBe(true);
      expect(component.form.get('election_other_description')?.value).toBe('Special Primary');
      expect(component.form.get('election_other_description')?.disabled).toBe(true);
    });
  });

  describe('getConfirmations()', () => {
    it('should return false if no transaction', async () => {
      component.transaction = undefined;
      const res = await component.getConfirmations();
      expect(res).toBe(false);
    });

    it('should call confirm with user', async () => {
      confirmSpy.mockImplementation((confirmation: Confirmation) => {
        if (confirmation.accept) return confirmation?.accept();
      });
      fixture.detectChanges();
      const res = await component.getConfirmations();
      expect(res).toBeTruthy();
      expect(confirmSpy).toHaveBeenCalled();
    });
  });

  it('should populate treasurer data from committee for schedule E', () => {
    component.transaction = testIndependentExpenditure();
    const ca = testCommitteeAccount();
    fixture.detectChanges();
    expect(component.form.get(component.templateMap['signatory_1_last_name'])!.value).toBe(ca.treasurer_name_2);
    expect(component.form.get(component.templateMap['signatory_1_first_name'])!.value).toBe(ca.treasurer_name_1);
    expect(component.form.get(component.templateMap['signatory_1_middle_name'])!.value).toBe(ca.treasurer_name_middle);
    expect(component.form.get(component.templateMap['signatory_1_prefix'])!.value).toBe(ca.treasurer_name_prefix);
    expect(component.form.get(component.templateMap['signatory_1_suffix'])!.value).toBe(ca.treasurer_name_suffix);
  });

  describe('aggregate calculation', () => {
    it('should request the previous transaction', async () => {
      const form = new FormGroup(
        {
          expenditure_amount: new SubscriptionFormControl(),
          expenditure_date: new SubscriptionFormControl(),
        },
        { updateOn: 'blur' },
      );
      const contactId$ = new Subject<string>();
      const contactIdMap: ContactIdMapType = { contact_1: contactId$ };

      const transaction = SchETransaction.fromJSON({
        transaction_type_identifier: ScheduleETransactionTypes.INDEPENDENT_EXPENDITURE,
        aggregation_group: AggregationGroups.INDEPENDENT_EXPENDITURE,
        expenditure_amount: 50,
      });

      TransactionFormUtils.handleShowAggregateValueChanges(
        component,
        form,
        transaction,
        contactIdMap,
        {
          amount: 'expenditure_amount',
          date: 'expenditure_date',
        } as TransactionTemplateMapType,
        false,
      );

      form.get('expenditure_amount')?.setValue(25);
      form.get('expenditure_date')?.setValue(new Date('1-1-2013'));
      expect(transactionServiceSpy.getPreviousEntityAggregate).not.toHaveBeenCalled();

      contactId$.next('1234-abcd-1234-abcd');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(transactionServiceSpy.getPreviousEntityAggregate).toHaveBeenCalled();
    });

    it('should keep aggregate null until all fields are provided, and calculate when present', async () => {
      const form = new FormGroup(
        {
          expenditure_amount: new SubscriptionFormControl(null),
          expenditure_date: new SubscriptionFormControl(null),
          aggregate: new SubscriptionFormControl(null),
        },
        { updateOn: 'change' },
      );
      const contactId$ = new Subject<string>();
      const contactIdMap: ContactIdMapType = { contact_1: contactId$ };

      const transaction = SchETransaction.fromJSON({
        transaction_type_identifier: ScheduleETransactionTypes.INDEPENDENT_EXPENDITURE,
        aggregation_group: AggregationGroups.INDEPENDENT_EXPENDITURE,
      });

      transactionServiceSpy.getPreviousEntityAggregate.mockReturnValue(of(100));

      TransactionFormUtils.handleShowAggregateValueChanges(
        component,
        form,
        transaction,
        contactIdMap,
        {
          amount: 'expenditure_amount',
          date: 'expenditure_date',
          aggregate: 'aggregate',
        } as TransactionTemplateMapType,
        false,
      );

      expect(form.get('aggregate')?.value).toBeNull();

      contactId$.next('1234-abcd-1234-abcd');
      form.get('expenditure_date')?.setValue(new Date('1-1-2013'));
      fixture.detectChanges();
      await fixture.whenStable();

      // Still null because amount is missing
      expect(form.get('aggregate')?.value).toBeNull();

      form.get('expenditure_amount')?.setValue(50);
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve, 200));
      await fixture.whenStable();

      expect(form.get('aggregate')?.value).toBe(150);
    });
  });
});
