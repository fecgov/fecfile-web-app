import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { isForm3Group, Report, ReportTypes } from 'app/shared/models/reports/report.model';
import { TransactionContributionsAndLoanReceiptsComponent } from './transaction-contributions-and-loan-receipts/transaction-contributions-and-loan-receipts.component';
import { TransactionReceiptsComponent } from './transaction-receipts/transaction-receipts.component';
import { TransactionDisbursementsComponent } from './transaction-disbursements/transaction-disbursements.component';
import { TransactionLoansAndDebtsComponent } from './transaction-loans-and-debts/transaction-loans-and-debts.component';
import { Toolbar } from 'primeng/toolbar';
import { PrimeTemplate } from 'primeng/api';
import { TableActionsButtonComponent } from '../../../shared/components/table-actions-button/table-actions-button.component';
import { SelectReportDialogComponent } from './select-report-dialog/select-report-dialog.component';
import { SecondaryReportSelectionDialogComponent } from '../secondary-report-selection-dialog/secondary-report-selection-dialog.component';
import { TableAction } from 'app/shared/components/table-actions-button/table-actions';
import { TransactionListRecord } from 'app/shared/models/transaction-list-record.model';

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['../transaction.scss', './transaction-list.component.scss'],
  imports: [
    Toolbar,
    PrimeTemplate,
    TableActionsButtonComponent,
    TransactionReceiptsComponent,
    TransactionContributionsAndLoanReceiptsComponent,
    TransactionDisbursementsComponent,
    TransactionLoansAndDebtsComponent,
    SelectReportDialogComponent,
    SecondaryReportSelectionDialogComponent,
  ],
})
export class TransactionListComponent {
  private readonly router = inject(Router);
  private readonly store = inject(Store);

  readonly report = this.store.selectSignal(selectActiveReport);

  readonly reportSelectDialogVisible = signal(false);
  reportSelectFormType?: ReportTypes;
  reportSelectionTransaction?: TransactionListRecord;
  reportSelectionCreateMethod = () => {
    return;
  };

  availableReports: Report[] = [];
  public tableActions: TableAction<Report>[] = [
    new TableAction(
      'Add a receipt',
      this.createTransactions.bind(this, 'receipt'),
      (report: Report) => isForm3Group(report.report_type),
      () => true,
    ),
    new TableAction(
      'Add a disbursement',
      this.createTransactions.bind(this, 'disbursement'),
      (report: Report) => isForm3Group(report.report_type),
      () => true,
    ),
    new TableAction(
      'Add loans and debts',
      this.createTransactions.bind(this, 'loans-and-debts'),
      (report: Report) => isForm3Group(report.report_type),
      () => true,
    ),
    new TableAction(
      'Add other transactions',
      this.createTransactions.bind(this, 'other-transactions'),
      (report: Report) => isForm3Group(report.report_type),
      () => false,
    ),
    new TableAction(
      'Add an independent expenditure',
      this.createF24Transactions.bind(this),
      (report: Report) => report.report_type === ReportTypes.F24,
      () => true,
    ),
  ];
  transaction?: TransactionListRecord;

  readonly contributionsAndLoanReceipts = viewChild.required(TransactionContributionsAndLoanReceiptsComponent);
  readonly receipts = viewChild.required(TransactionReceiptsComponent);
  readonly disbursements = viewChild.required(TransactionDisbursementsComponent);
  readonly loans = viewChild.required(TransactionLoansAndDebtsComponent);

  readonly isForm6 = computed(() => this.report().report_type === ReportTypes.F6);
  readonly isForm24 = computed(() => this.report().report_type === ReportTypes.F24);
  readonly isForm3Group = computed(() => isForm3Group(this.report().report_type));

  async createTransactions(transactionCategory: string, report: Report): Promise<void> {
    await this.router.navigateByUrl(`/reports/transactions/report/${report?.id}/select/${transactionCategory}`);
  }

  async createF24Transactions(report?: Report): Promise<void> {
    await this.router.navigateByUrl(`/reports/f24/report/${report?.id}/transactions/select/independent-expenditures`);
  }

  public openSecondaryReportSelectionDialog(
    transaction: TransactionListRecord,
    formType: ReportTypes,
    createMethod: () => void,
  ) {
    this.reportSelectDialogVisible.set(true);
    this.reportSelectFormType = formType;
    this.reportSelectionTransaction = transaction;
    this.reportSelectionCreateMethod = createMethod;
  }

  public onTableActionClick(action: TableAction<Report>, report: Report) {
    action.action(report);
  }

  refreshTables() {
    if (this.isForm6()) return Promise.all([this.contributionsAndLoanReceipts().refreshTable()]);
    if (this.isForm24()) return Promise.all([this.disbursements().refreshTable()]);
    return Promise.all([
      this.receipts().refreshTable(),
      this.disbursements().refreshTable(),
      this.loans().refreshTable(),
    ]);
  }
}
