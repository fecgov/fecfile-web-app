import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TableComponent } from 'app/shared/components/table/table.component';
import { TableActionsButtonComponent } from 'app/shared/components/table-actions-button/table-actions-button.component';
import { LabelPipe } from 'app/shared/pipes/label.pipe';
import { TransactionReceiptsComponent } from '../transaction-receipts/transaction-receipts.component';

@Component({
  selector: 'app-transaction-contributions-and-loan-receipts',
  templateUrl: '../transaction-receipts/transaction-receipts.component.html',
  styleUrls: ['../../transaction.scss', '../transaction-disbursements/transaction-disbursements.component.scss'],
  imports: [TableComponent, RouterLink, TableActionsButtonComponent, LabelPipe],
})
export class TransactionContributionsAndLoanReceiptsComponent extends TransactionReceiptsComponent {
  override readonly tableTitle = 'Contributions and loan receipts';
  override readonly caption =
    'Schedule A contributions and loan receipts by Line, Type, Name, Date, Memo, Amount, Transaction ID, Associated with, and Actions.';

  protected override aggregateColumns() {
    return [];
  }
}
