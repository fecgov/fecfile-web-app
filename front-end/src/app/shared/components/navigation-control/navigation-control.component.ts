/* eslint-disable @typescript-eslint/no-explicit-any */
import { Component, computed, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import {
  ScheduleATransactionTypeLabels,
  UnimplementedTypeEntityCategories,
} from 'app/shared/models/scha-transaction.model';
import { ScheduleBTransactionTypeLabels } from 'app/shared/models/schb-transaction.model';
import { ScheduleC2TransactionTypeLabels } from 'app/shared/models/schc2-transaction.model';
import { ScheduleETransactionTypeLabels } from 'app/shared/models/sche-transaction.model';
import {
  cloneNavigationEvent,
  ControlType,
  NavigationAction,
  NavigationControl,
  NavigationDestination,
  NavigationEvent,
} from 'app/shared/models/transaction-navigation-controls.model';
import { SubTransactionGroup } from 'app/shared/models/transaction-type.model';
import { cloneInstance, Transaction, TransactionTypes } from 'app/shared/models/transaction.model';
import { LabelUtils } from 'app/shared/utils/label.utils';
import { DISABLED_TRANSACTION_TYPES } from 'app/shared/utils/transaction-disable.utils';
import { getTransactionTypeClass, TransactionTypeUtils } from 'app/shared/utils/transaction-type.utils';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { navigationEventSetAction } from 'app/store/navigation-event.actions';
import { singleClickDisableAction } from 'app/store/single-click.actions';
import { selectSingleClickDisabled } from 'app/store/single-click.selectors';
import { derivedAsync } from 'ngxtension/derived-async';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { PopoverModule } from 'primeng/popover';
import { Ripple } from 'primeng/ripple';
import { SplitButtonModule } from 'primeng/splitbutton';

@Component({
  selector: 'app-navigation-control',
  templateUrl: './navigation-control.component.html',
  styleUrls: ['./navigation-control.component.scss'],
  imports: [ButtonModule, Ripple, PopoverModule, FormsModule, SplitButtonModule],
})
export class NavigationControlComponent {
  private readonly el = inject(ElementRef);
  private readonly store = inject(Store);
  private readonly report = this.store.selectSignal(selectActiveReport);
  readonly navigationControl = input.required<NavigationControl>();
  readonly transaction = input<Transaction | undefined>(undefined);
  readonly disabledTypes = computed(() => {
    if (!this.transaction()) return new Set();
    return new Set(DISABLED_TRANSACTION_TYPES[this.report().report_type]);
  });

  readonly dropdownOptions = derivedAsync(
    () => {
      const transaction = this.transaction();
      const navigationControl = this.navigationControl();
      if (!transaction || !navigationControl) return [];
      if (navigationControl.controlType == ControlType.DROPDOWN) return this.getOptions(transaction);
      return [];
    },
    { initialValue: [] },
  );

  readonly popoverHidden = signal(true);

  readonly items: MenuItem[] = [
    {
      label: 'Save and...',
      disabled: true,
    },
    { separator: true },
    {
      label: 'Clone',
      command: () => {
        this.saveAndClone();
      },
    },
    {
      label: 'Add another',
      command: () => {
        this.saveAndAddAnother();
      },
    },
  ];

  // This could be a signal but the transaction data is getting updated out of sync
  readonly singleClickDisabled = this.store.selectSignal(selectSingleClickDisabled);
  readonly isDisabled = () =>
    !!this.navigationControl()?.disabledCondition(this.transaction()) || this.singleClickDisabled();
  readonly controlType = ControlType;
  readonly type = computed(() => this.navigationControl().controlType);

  saveAndAddAnother() {
    this.store.dispatch(singleClickDisableAction());
    const navControl = this.navigationControl();
    const transaction = this.transaction();
    if (!transaction) return;
    const navigationEvent = new NavigationEvent(
      navControl.navigationAction,
      NavigationDestination.ANOTHER,
      cloneInstance(transaction),
      transaction.transaction_type_identifier as TransactionTypes,
    );
    this.store.dispatch(navigationEventSetAction(navigationEvent));
  }

  saveAndClone() {
    this.store.dispatch(singleClickDisableAction());
    const navControl = this.navigationControl();
    const transaction = this.transaction();
    if (!transaction) return;
    const navigationEvent = new NavigationEvent(
      navControl.navigationAction,
      NavigationDestination.CLONE,
      cloneInstance(transaction),
      transaction.transaction_type_identifier as TransactionTypes,
    );
    this.store.dispatch(navigationEventSetAction(navigationEvent));
  }

  clickButton(): void {
    /** click handler for button version of control
     * determine destination transaction type based on navigation destination
     * if the navigation destination is CHILD, then the destination transaction
     *    type is the first subTransactionType
     * if the navigation destination is ANOTHER, then the destination transaction type is the
     *    same as the current transaction
     */
    let destinationTransactionType: TransactionTypes | undefined;
    const navControl = this.navigationControl();
    const transaction = this.transaction();
    if (!transaction) return;
    // Handle CHILD case by determining child TransactionType
    if (
      navControl.navigationDestination === NavigationDestination.CHILD &&
      transaction.transactionType.subTransactionConfig
    ) {
      destinationTransactionType = (
        transaction.transactionType.subTransactionConfig(this.report().report_type) as TransactionTypes[]
      )[0];
    }

    // Handle ANOTHER case by determining child TransactionType
    if (navControl.navigationDestination === NavigationDestination.ANOTHER && transaction.transaction_type_identifier) {
      destinationTransactionType = transaction.transaction_type_identifier as TransactionTypes;
    }

    const navigationEvent = new NavigationEvent(
      navControl.navigationAction,
      navControl.navigationDestination,
      cloneInstance(transaction),
      destinationTransactionType,
    );
    this.store.dispatch(singleClickDisableAction());
    this.store.dispatch(navigationEventSetAction(navigationEvent));
  }

  onDropdownChange(event: { value: NavigationEvent }): void {
    // Handle click event for dropdown version of control
    if (event.value.action) {
      const navigationEvent = cloneNavigationEvent(event.value);
      this.store.dispatch(singleClickDisableAction());
      this.store.dispatch(navigationEventSetAction(navigationEvent));
    }
  }

  getOptionFromConfig = (
    config: SubTransactionGroup | TransactionTypes,
    transaction: Transaction,
    isParentConfig = false,
  ): any => {
    /** Interpret config to return either a group of navigation options or a single navigation option
     * If the config is a group, return a group of options, recursively calling getOptionFromConfig
     * If the config is a single transaction type, return a single navigation option
     * If the transaction type is not implemented, return just a label for the transaction type (unclickable)
     */
    // Return a group of options
    if ((config as SubTransactionGroup).subTransactionTypes) {
      const group = config as SubTransactionGroup;
      return {
        label: group.groupName,
        items: group.subTransactionTypes.map((type) => this.getOptionFromConfig(type, transaction, isParentConfig)),
      };
    }
    const typeId = config as TransactionTypes;

    // Return an unclicable label if the transaction type is not implemented
    if (!getTransactionTypeClass(typeId)) {
      return { label: LabelUtils.get(UnimplementedTypeEntityCategories, typeId) };
    }
    const type = TransactionTypeUtils.factory(typeId);

    // return a single navigation option
    return {
      label:
        type.shortName ||
        LabelUtils.get(ScheduleATransactionTypeLabels, typeId) ||
        LabelUtils.get(ScheduleBTransactionTypeLabels, typeId) ||
        LabelUtils.get(ScheduleC2TransactionTypeLabels, typeId) ||
        LabelUtils.get(ScheduleETransactionTypeLabels, typeId),
      value: new NavigationEvent(
        NavigationAction.SAVE,
        // If this control came from the parent, the desination is ANOTHER
        isParentConfig ? NavigationDestination.ANOTHER : NavigationDestination.CHILD,
        transaction,
        typeId,
      ),
    };
  };

  getOptions(transaction: Transaction): any {
    /** Get options for dropdown based on transactionType and parentTransactionType
     * If parentTransactionType is provided, include options from parentTransactionType
     *    options from parent transaction will have the destionaion of ANOTHER
     * Options from the current transaction type will have the destination of CHILD
     *
     * Sub transaction config can be an array or a single config.
     *    A single config can contain a group of transaction types or just be a single
     *    transaction type
     */
    const config = transaction.transactionType.subTransactionConfig?.(this.report().report_type);
    const parentConfig = transaction.parent_transaction?.transactionType.subTransactionConfig?.(
      this.report().report_type,
    );
    const options = [];
    // either flatten an array or add a single config
    if (Array.isArray(parentConfig)) {
      options.push(...parentConfig.map((type) => this.getOptionFromConfig(type, transaction, true)));
    } else if (parentConfig) {
      options.push(this.getOptionFromConfig(parentConfig, transaction, true));
    }
    // either flatten an array or add a single config
    if (Array.isArray(config)) {
      options.push(...config.map((type) => this.getOptionFromConfig(type, transaction)));
    } else if (config) {
      options.push(this.getOptionFromConfig(config, transaction));
    }
    return options;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const isInsideThisInstance = this.el.nativeElement.contains(target);
    if (!isInsideThisInstance) this.popoverHidden.set(true);
  }
}
