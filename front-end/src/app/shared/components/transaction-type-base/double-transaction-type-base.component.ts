import { afterNextRender, Directive, effect, OnDestroy, OnInit, signal, viewChildren } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { NavigationEvent } from 'app/shared/models/transaction-navigation-controls.model';
import {
  TemplateMapKeyType,
  TransactionTemplateMapType,
  TransactionType,
} from 'app/shared/models/transaction-type.model';
import { Transaction } from 'app/shared/models/transaction.model';
import { blurActiveInput, printFormErrors, scrollToTop } from 'app/shared/utils/form.utils';
import { LabelUtils, PrimeOptions } from 'app/shared/utils/label.utils';
import { SchemaUtils } from 'app/shared/utils/schema.utils';
import { getContactTypeOptions } from 'app/shared/utils/transaction-type-properties';
import { AccordionPanel } from 'primeng/accordion';
import { SelectItem } from 'primeng/api';
import { firstValueFrom, of } from 'rxjs';
import { singleClickEnableAction } from '../../../store/single-click.actions';
import { Contact, ContactTypeLabels } from '../../models/contact.model';
import { TransactionChildFormUtils } from './transaction-child-form.utils';
import { ContactIdMapType, TransactionContactUtils } from './transaction-contact.utils';
import { TransactionFormUtils } from './transaction-form.utils';
import { TransactionTypeBaseComponent } from './transaction-type-base.component';
import {
  buildCandidateSchema,
  candidateOfficeFields,
  CandidateOfficeModel,
} from '../signal-form/candidate-office-form/candidate-office-form.component';

/**
 * This component is to help manage a form that contains 2 transactions that the
 * user needs to fill out and submit to the back end.
 *
 * The primary transaction code is inherited from the TransactionTypeBaseComponent. This
 * abstract component class adds a child transaction that is defined in the parent
 * transaction's TransactionType class.
 */
@Directive()
export abstract class DoubleTransactionTypeBaseComponent
  extends TransactionTypeBaseComponent
  implements OnInit, OnDestroy
{
  readonly accordionValue = signal(0);
  childFormProperties: string[] = [];
  childTransactionType?: TransactionType;
  childTransaction?: Transaction;
  childContactTypeOptions: PrimeOptions = LabelUtils.getPrimeOptions(ContactTypeLabels);
  childForm: FormGroup = this.fb.group({}, { updateOn: 'blur' });
  childContactIdMap: ContactIdMapType = {};
  childTemplateMap: TransactionTemplateMapType = {} as TransactionTemplateMapType;
  childMemoHasOptional$ = of(false);
  readonly childInheritedCandidateOfficeFields = signal<readonly (keyof CandidateOfficeModel)[]>([]);
  readonly childCandidateOfficeForm = form(
    this.candidateOfficeModel,
    buildCandidateSchema({
      defaultOffice: () => undefined,
      presidentialScheduleE: this.isPresidentialScheduleE.bind(this),
      inheritedFields: this.childInheritedCandidateOfficeFields,
    }),
  );

  scrollToError = false;
  protected readonly animationTime = 50;
  protected readonly accordionPanels = viewChildren(AccordionPanel);
  forms: FormGroup[] = [];

  constructor() {
    super();
    effect(() => {
      const value = this.accordionValue();
      if (this.scrollToError) {
        this.addListener(this.accordionPanels()[value]);
      } else {
        scrollToTop();
      }
    });
  }

  /**
   * Will scroll to the first error in the associated panel,
   * as soon as it's finished opening
   * @param panel
   */
  addListener(panel: AccordionPanel) {
    panel.el.nativeElement.addEventListener(
      'transitionend',
      () => {
        this.scrollToFirstInvalidControl();
        this.scrollToError = false;
      },
      { once: true },
    );
  }

  override ngOnInit(): void {
    // Initialize primary form.
    super.ngOnInit();

    // Initialize child form.
    if (this.transaction) {
      this.childTransaction = this.getChildTransaction(this.transaction, 0);
    } else {
      throw new Error('FECfile+: Transaction not found for double-entry transaction form');
    }
    if (!this.childTransaction) {
      throw new Error('FECfile+: Child transaction not found for double-entry transaction form');
    }
    this.childTransaction.parent_transaction = this.transaction;
    this.childTransactionType = this.childTransaction?.transactionType;
    this.childInheritedCandidateOfficeFields.set(
      (this.childTransactionType?.getInheritedFields(this.childTransaction) ?? []).filter(
        (field): field is keyof CandidateOfficeModel => candidateOfficeFields.has(field),
      ),
    );
    if (!this.childTransactionType?.templateMap) {
      throw new Error('FECfile+: Template map not found for double transaction double-entry transaction form');
    }
    this.childTemplateMap = this.childTransactionType.templateMap;
    this.childContactTypeOptions = getContactTypeOptions(this.childTransactionType.contactTypeOptions ?? []);
    this.childFormProperties = this.childTransactionType.getFormControlNames();
    this.childForm = this.fb.group(
      SchemaUtils.getFormGroupFieldsNoBlur(this.childFormProperties, this.childTransactionType.schema),
      {
        updateOn: 'blur',
      },
    );

    if (
      this.childTransactionType
        ?.getInheritedFields(this.childTransaction)
        ?.includes('memo_code' as TemplateMapKeyType) &&
      this.transactionType
    ) {
      this.childMemoHasOptional$ = this.memoHasOptional$;
    } else {
      this.childMemoHasOptional$ = this.getMemoHasOptional$(this.childForm, this.childTransactionType);
    }

    TransactionFormUtils.onInit(
      this,
      this.childForm,
      this.childTransaction,
      this.childContactIdMap,
      this.contactService,
      this.activeReport().isF3,
    );
    TransactionChildFormUtils.childOnInit(this, this.childForm, this.childTransaction);
    // Determine which accordion pane to open initially based on transaction id in page URL
    const transactionId = this.activatedRoute.snapshot.params['transactionId'];
    if (this.childTransaction && transactionId && this.childTransaction?.id === transactionId) {
      this.accordionValue.set(1);
    }
    this.forms = [this.form, this.childForm];
  }

  /**
   * For certain transactions, like CONDUIT_EARMARK_OUT, the transaction_type_identifier
   * will not match the transaction type model name because it is assigned DEPOSITED
   * and UNDEPOSITED variations of the model name for its TTI. We account for that here
   * when comparing the child to the transaction types dependent on the parent
   * @param transaction
   * @param index
   * @returns
   */
  getChildTransaction(transaction: Transaction, index: number): Transaction | undefined {
    return transaction?.children?.filter((child) => {
      const transactionTypeId = transaction?.transactionType?.dependentChildTransactionTypes?.[index];
      const transactionTypeIdVariations = [
        transactionTypeId,
        `${transactionTypeId}_DEPOSITED`,
        `${transactionTypeId}_UNDEPOSITED`,
      ];
      return transactionTypeIdVariations.includes(child.transaction_type_identifier);
    })[0];
  }

  override submit(navigationEvent: NavigationEvent): Promise<void> {
    this.updateContactData();
    const payload: Transaction = TransactionFormUtils.getPayloadTransaction(
      this.transaction,
      this.activeReportId,
      this.form,
      this.formProperties,
      this.templateMap,
      this.candidateOfficeModel(),
    );

    payload.children = [
      TransactionFormUtils.getPayloadTransaction(
        this.childTransaction,
        this.activeReportId,
        this.childForm,
        this.childFormProperties,
        this.childTemplateMap,
        this.candidateOfficeModel(),
      ),
    ];
    payload.children[0].reports = payload.reports;

    return this.processPayload(payload, navigationEvent);
  }

  /**
   * update all contacts with changes from form.
   */
  protected updateContactData() {
    if (this.transaction && this.childTransaction) {
      const candidateOffice = this.candidateOfficeModel();
      TransactionContactUtils.updateContactsWithForm(this.transaction, this.templateMap, this.form, candidateOffice);
      TransactionContactUtils.updateContactsWithForm(
        this.childTransaction,
        this.childTemplateMap,
        this.childForm,
        candidateOffice,
      );
    } else {
      this.store.dispatch(singleClickEnableAction());
      throw new Error('FECfile+: No transactions submitted for double-entry transaction form.');
    }
  }

  override async validateForm() {
    this.candidateOfficeForm.candidate_office().markAsTouched();
    this.candidateOfficeForm.candidate_state().markAsTouched();
    this.candidateOfficeForm.candidate_district().markAsTouched();
    this.formSubmitted = true;

    let invalid = -1;
    this.forms.forEach(async (form) => {
      blurActiveInput(form);
      if (form.pending) await firstValueFrom(form.statusChanges);
    });

    this.forms.forEach((form, index) => (invalid = this.validate(form, index, invalid)));

    return this.isValid(invalid);
  }

  protected validate(form: FormGroup, index: number, invalid: number = -1) {
    if (form.invalid) {
      printFormErrors(form);
      if (invalid === -1) invalid = index;
    }
    return invalid;
  }

  protected async isValid(invalid: number): Promise<boolean> {
    if (invalid === -1) {
      this.scrollToError = false;
      return true;
    } else {
      this.store.dispatch(singleClickEnableAction());
      if (this.accordionValue() === invalid) {
        afterNextRender(() => this.scrollToFirstInvalidControl(), { injector: this.injector });
      } else {
        this.scrollToError = true;
        this.accordionValue.set(invalid);
      }
      return false;
    }
  }

  override async getConfirmations(): Promise<boolean> {
    if (!this.childTransaction) return false;
    const result = await super.getConfirmations();
    if (!result) return false;
    return this.confirmationService.confirmWithUser(this.childForm, {
      contactConfig: this.childTransaction.transactionType?.contactConfig ?? {},
      getContact: this.getContact.bind(this),
      getTemplateMap: this.getTemplateMap.bind(this),
      transaction: this.childTransaction,
      candidateOffice: this.candidateOfficeModel(),
    });
  }

  override resetForm() {
    super.resetForm();
    TransactionFormUtils.resetForm(
      this.childForm,
      this.childTransaction,
      this.childContactTypeOptions,
      this.committeeStore.committee()!,
    );
  }

  override updateFormWithPrimaryContact(selectItem: SelectItem<Contact>): void {
    super.updateFormWithPrimaryContact(selectItem);
    if (
      this.childTransaction?.transactionType?.getUseParentContact(this.childTransaction) &&
      this.transaction?.contact_1
    ) {
      this.childTransaction.contact_1 = this.transaction.contact_1;
      this.childForm.get('entity_type')?.setValue(selectItem.value.type);
      if (selectItem.value.id) {
        this.childContactIdMap['contact_1']?.next(selectItem.value.id);
      }
    }
  }

  childUpdateFormWithPrimaryContact(selectItem: SelectItem<Contact>) {
    TransactionContactUtils.updateFormWithPrimaryContact(
      selectItem,
      this.childForm,
      this.childTransaction,
      this.childContactIdMap['contact_1'],
      this.candidateOfficeModel,
    );

    if (this.childTransaction) {
      this.updateInheritedFields(this.childForm, this.childTransaction);
    } else {
      throw new Error('FECfile+: Missing child transaction.');
    }
  }

  childClearFormPrimaryContact() {
    TransactionContactUtils.clearFormPrimaryContact(
      this.childForm,
      this.childTransaction,
      this.childContactIdMap['contact_1'],
    );
  }

  updateInheritedFields(childForm: FormGroup, childTransaction: Transaction): void {
    // Some inherited fields (such as memo_code) cannot be set before the components are initialized.
    // This happens most reliably when the user selects a contact for the child transaction.
    // Afterwards, inherited fields are updated to match parent values.

    childTransaction.transactionType?.getInheritedFields(childTransaction)?.forEach((inherittedField) => {
      if (childTransaction.transactionType) {
        const childFieldControl = childForm.get(childTransaction.transactionType.templateMap[inherittedField]);
        childFieldControl?.enable();
        const value = this.form.get(this.templateMap[inherittedField])?.value;
        if (value !== undefined) {
          childFieldControl?.setValue(value);
          childFieldControl?.updateValueAndValidity();
        }
        childFieldControl?.disable();
      } else {
        throw new Error('FECfile+: Transaction missing transactionType.');
      }
    });
  }

  childUpdateFormWithCandidateContact(selectItem: SelectItem<Contact>) {
    TransactionContactUtils.updateFormWithCandidateContact(
      selectItem,
      this.childForm,
      this.childTransaction,
      this.childContactIdMap['contact_2'],
      this.candidateOfficeModel,
    );
  }

  childUpdateFormWithSecondaryContact(selectItem: SelectItem<Contact>) {
    TransactionContactUtils.updateFormWithSecondaryContact(
      selectItem,
      this.childForm,
      this.childTransaction,
      this.childContactIdMap['contact_2'],
    );
  }

  childUpdateFormWithTertiaryContact(selectItem: SelectItem<Contact>) {
    TransactionContactUtils.updateFormWithTertiaryContact(
      selectItem,
      this.childForm,
      this.childTransaction,
      this.childContactIdMap['contact_3'],
    );
  }
}
