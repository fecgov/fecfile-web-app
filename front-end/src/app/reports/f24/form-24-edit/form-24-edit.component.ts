import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { apply, form, FormField, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { buildF24Name, ReportFormData, reportFormSchema } from 'app/reports/form-type-dialog/report-form.schema';
import { SaveCancelComponent } from 'app/shared/components/save-cancel/save-cancel.component';
import { SignalFormComponent } from 'app/shared/components/signal-form/signal-form.component';
import { InputGroupInput } from 'app/shared/components/signal-inputs/input-group/input-group.input';
import { SelectButtonInput } from 'app/shared/components/signal-inputs/select-button-input/select-button.input';
import { Form24 } from 'app/shared/models/reports/form-24.model';
import { ReportTypes } from 'app/shared/models/reports/report.model';
import { Form24Service } from 'app/shared/services/form-24.service';
import { Form6Service } from 'app/shared/services/form-6.service';
import { form24Options } from 'app/shared/utils/label.utils';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { effectOnceIf } from 'ngxtension/effect-once-if';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-f24-edit',
  templateUrl: './form-24-edit.component.html',
  imports: [FormField, SaveCancelComponent, SelectButtonInput, InputGroupInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Form24EditComponent extends SignalFormComponent<ReportFormData> {
  readonly form24Options = form24Options;
  protected readonly router = inject(Router);
  private readonly messageService = inject(MessageService);
  private readonly form24Service = inject(Form24Service);
  private readonly form6Service = inject(Form6Service);
  private readonly store = inject(Store);

  private readonly activeReport = this.store.selectSignal(selectActiveReport);
  private readonly report = computed(() => this.activeReport() as Form24);
  readonly typeHour = computed(() => {
    const type = this.form.f24Type().value();
    return type ? `${type}-Hour:` : null;
  });

  readonly model = signal<ReportFormData>({ type: ReportTypes.F24, f24Type: null, name: '' });
  readonly form = form(this.model, (schemaPath) => {
    apply(schemaPath, reportFormSchema(this.form24Service, this.form6Service, this.report().id));
  });

  constructor() {
    super();
    effectOnceIf(
      () => this.report(),
      (report) => {
        const regex = /^(24-Hour:\s|48-Hour:\s)(.*)$/;
        const match = report.name?.match(regex);
        if (match) {
          this.form().reset({
            type: ReportTypes.F24,
            f24Type: match[1].includes('24') ? '24' : '48',
            name: match[2],
          });
        }
      },
    );
  }

  submitForm(action: 'continue' | void) {
    return submit(this.form, {
      ignoreValidators: 'none',
      action: async () => {
        try {
          const { f24Type, name } = this.form().value();
          const payload = Form24.fromJSON({
            ...this.report()!,
            name: buildF24Name(f24Type!, name ?? ''),
          });
          await this.form24Service.update(payload, ['name']);

          this.messageService.add({
            severity: 'success',
            summary: 'Successful',
            detail: 'Report name updated',
            life: 3000,
          });
          if (action === 'continue') {
            this.router.navigate(['/reports/transactions/report/', this.report().id, 'list']);
          } else {
            this.router.navigateByUrl('/reports');
          }
          return;
        } catch {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to update form 24 name',
            life: 3000,
          });
          return { kind: 'serverError', message: 'Failed to submit form:' };
        }
      },
      onInvalid: (field) => {
        const firstError = field().errorSummary()[0];
        firstError?.fieldTree().focusBoundControl();
      },
    });
  }
}
