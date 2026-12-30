import { Component, computed, inject, model, signal } from '@angular/core';
import { apply, form, FormField, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { CommitteeStore } from 'app/committee/committee.store';
import { DialogComponent } from 'app/shared/components/dialog/dialog.component';
import { InputGroupInput } from 'app/shared/components/signal-inputs/input-group/input-group.input';
import { SelectButtonInput } from 'app/shared/components/signal-inputs/select-button-input/select-button.input';
import { SelectInput } from 'app/shared/components/signal-inputs/select-input/select.input';
import { Form24, Form6, ReportTypes } from 'app/shared/models';
import { Form24Service } from 'app/shared/services/form-24.service';
import { FormType, getFormTypes } from 'app/shared/utils/form-type.utils';
import { form24Options } from 'app/shared/utils/label.utils';
import { environment } from 'environments/environment';
import { MessageService } from 'primeng/api';

import { Form6Service } from 'app/shared/services/form-6.service';
import { buildF24Name, ReportFormData, reportFormSchema } from './report-form.schema';

@Component({
  selector: 'app-form-type-dialog',
  templateUrl: './form-type-dialog.component.html',
  styleUrls: ['./form-type-dialog.component.scss'],
  imports: [DialogComponent, FormField, SelectButtonInput, SelectInput, InputGroupInput],
})
export class FormTypeDialogComponent {
  private readonly committeeStore = inject(CommitteeStore);
  readonly form24Options = form24Options;
  readonly messageService = inject(MessageService);
  readonly router = inject(Router);
  private readonly form24Service = inject(Form24Service);
  private readonly form6Service = inject(Form6Service);
  readonly formTypeOptions = Array.from(getFormTypes(environment.showForm3), (mapping) => mapping[1]);
  readonly filteredOptions = computed(() => {
    const options = this.formTypeOptions.filter((type) => this.committeeStore.eligibleReportTypes().has(type.code));

    return options.map((option) => {
      return {
        label: option.label,
        description: option.description,
        value: option.code,
      };
    });
  });

  readonly dialogVisible = model(false);

  readonly reportFormModel = signal<ReportFormData>({ type: '', f24Type: null, name: '' });
  readonly reportForm = form(this.reportFormModel, (schemaPath) => {
    apply(schemaPath, reportFormSchema(this.form24Service, this.form6Service));
  });

  readonly typeHour = computed(() => {
    const type = this.reportForm.f24Type().value();
    return type ? `${type}-Hour:` : null;
  });
  readonly namePretext = computed(() => {
    if (this.reportForm.type().value() === ReportTypes.F24) return this.typeHour();
    return 'Form 6:';
  });
  readonly selectedLabel = computed(() => this.getFormType(this.reportForm.type().value())?.label);
  readonly selectedDescription = computed(() => this.getFormType(this.reportForm.type().value())?.description);

  submitForm() {
    return submit(this.reportForm, {
      action: async () => {
        try {
          const committee = this.committeeStore.committee();
          const { type, name, f24Type } = this.reportForm().value();
          if (type === ReportTypes.F24) {
            const form24 = Form24.fromJSON({
              name: buildF24Name(f24Type!, name!),
              report_type_24_48: f24Type,
              street_1: committee?.street_1,
              street_2: committee?.street_2,
              city: committee?.city,
              state: committee?.state,
              zip: committee?.zip,
              filer_committee_id_number: committee?.committee_id,
              committee_name: committee?.name,
            });
            const report = await this.form24Service.create(form24, ['report_type_24_48']);
            await this.router.navigateByUrl(`/reports/transactions/report/${report.id}/list`);
          } else if (type === ReportTypes.F6) {
            const form6 = Form6.fromJSON({
              name: 'Form 6: ' + name,
              street_1: committee?.street_1,
              street_2: committee?.street_2,
              city: committee?.city,
              state: committee?.state,
              zip: committee?.zip,
              filer_committee_id_number: committee?.committee_id,
              committee_name: committee?.name,
            });
            const report = await this.form6Service.create(form6, ['name']);
            await this.router.navigateByUrl(`/reports/transactions/report/${report.id}/list`);
          } else {
            await this.router.navigateByUrl(`/reports/${type.toLowerCase()}/create`);
          }
        } catch {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'There was an error creating this Form 24',
            life: 3000,
          });
        }
      },
    });
  }

  getFormType(type?: ReportTypes | ''): FormType | undefined {
    return type === undefined || type === '' ? undefined : getFormTypes(environment.showForm3).get(type as ReportTypes);
  }
}
