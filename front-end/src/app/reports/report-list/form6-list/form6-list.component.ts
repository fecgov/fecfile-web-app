import { Component, inject } from '@angular/core';
import { TableComponent } from 'app/shared/components/table/table.component';
import { Form6 } from 'app/shared/models';
import { Form6Service } from 'app/shared/services/form-6.service';
import { AbstractFormListComponent } from '../abstract-form-list.component';
import { SharedTemplatesComponent } from '../shared-templates.component';

@Component({
  selector: 'app-form6-list',
  imports: [TableComponent, SharedTemplatesComponent],
  templateUrl: './form6-list.component.html',
})
export class Form6ListComponent extends AbstractFormListComponent<Form6> {
  protected readonly itemService = inject(Form6Service);
  form6ToUpdate?: Form6;
  override readonly caption =
    'Data table of all F6 reports created by the committee broken down by report type, coverage date, status, version, Date filed, and actions.';

  protected getEmptyItem(): Form6 {
    return new Form6();
  }
}
