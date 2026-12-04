import { Component, computed, inject, model, resource, signal } from '@angular/core';
import { ElectionCycle } from '../election-cycle.model';
import { ElectionCycleService } from '../election-cycle.service';
import { ButtonModule } from 'primeng/button';
import { BreakpointStore } from '../../../store/breakpoint.store';
import { FormField, FormRoot } from '@angular/forms/signals';
import { SelectInput } from 'app/shared/components/signal-inputs/select-input/select.input';
import { NumberInput } from 'app/shared/components/signal-inputs/number-input/number.input';
import { DateInput } from 'app/shared/components/signal-inputs/date-input/date.input';
import { FecDatePipe } from '../../../shared/pipes/fec-date.pipe';
import { CookieService } from 'ngx-cookie-service';
import { TableModule } from 'primeng/table';
import { RippleModule } from 'primeng/ripple';
import { PrimeTemplate } from 'primeng/api';
import { SharedTableTemplates } from 'app/shared/components/table/shared-table.templates';
import { NgTemplateOutlet } from '@angular/common';
import * as FormConfig from './election-cycle-form.config';
import { TableActionsButtonComponent } from 'app/shared/components/table-actions-button/table-actions-button.component';
import { MessageWrapperService } from 'app/shared/services/message-wrapper.service';
import { AccordionModule } from 'primeng/accordion';
import { ElectionCycleTableComponent } from './election-cycle-table.component';
import { DateUtils } from 'app/shared/utils/date.utils';
import { environment } from 'environments/environment';
import { getHeaders } from 'app/shared/services/api.service';

export type InvalidReport = {
  report_code: string;
  report_code_label: string;
  coverage_from_date: string;
  coverage_through_date: string;
};

export type CoverageValidationResponse = {
  valid: boolean;
  invalid_reports: InvalidReport[];
};

export type CoverageValidationRequest = {
  cycles: {
    id: string;
    start_date: string;
    end_date: string;
  }[];
};

@Component({
  selector: 'app-election-cycle-list',
  imports: [
    ButtonModule,
    RippleModule,
    AccordionModule,
    FormField,
    SelectInput,
    NumberInput,
    DateInput,
    FormRoot,
    FecDatePipe,
    TableModule,
    PrimeTemplate,
    SharedTableTemplates,
    NgTemplateOutlet,
    TableActionsButtonComponent,
    FecDatePipe,
  ],
  providers: [ElectionCycleService, BreakpointStore, MessageWrapperService],
  templateUrl: './election-cycle-list.component.html',
  styleUrl: './election-cycle-list.component.scss',
})
export class ElectionCyclesListComponent extends ElectionCycleTableComponent {
  readonly messageService = inject(MessageWrapperService);
  private readonly cookieService = inject(CookieService);

  readonly coverageRequest = computed(() => {
    const cycles = this.model();

    if (cycles.length === 0 || cycles.some((cycle) => !cycle.coverage.startDate || !cycle.coverage.endDate)) {
      return undefined;
    }

    return {
      cycles: cycles.map((cycle) => ({
        id: cycle.id,
        start_date: DateUtils.convertDateToFecFormat(cycle.coverage.startDate),
        end_date: DateUtils.convertDateToFecFormat(cycle.coverage.endDate),
      })),
    };
  });

  readonly coverageValidation = resource<CoverageValidationResponse, CoverageValidationRequest | undefined>({
    params: () => this.coverageRequest(),
    loader: async ({ params, abortSignal }) => {
      const response = await fetch(`${environment.apiUrl}/election-cycles/validate-report-coverage/`, {
        method: 'POST',
        credentials: 'include',
        headers: getHeaders(this.cookieService),
        body: JSON.stringify(params),
        signal: abortSignal,
      });

      if (!response.ok) {
        throw new Error('Could not verify date coverage.');
      }

      return response.json() as Promise<CoverageValidationResponse>;
    },
  });

  readonly invalidReports = computed(() => this.coverageValidation.value()?.invalid_reports ?? []);
  readonly coverageValidationLoading = computed(() => this.coverageValidation.isLoading());
  readonly coverageValidationError = computed(() => this.coverageValidation.error() !== undefined);

  readonly editingRowKeys = signal<{ [s: string]: boolean }>({});
  readonly isEditing = computed(() => Object.keys(this.editingRowKeys()).length > 0);
  readonly existingIds = computed(() =>
    Object.keys(this.editingRowKeys())
      .filter((id) => !id.startsWith('temp'))
      .join(','),
  );
  readonly model = signal<FormConfig.ElectionCycleFormModel>([]);
  readonly form = FormConfig.createElectionCycleForm(
    this.model,
    this.existingIds,
    this.coverageValidation.value,
    this.coverageValidationLoading,
    this.coverageValidationError,
    this.cookieService,
    this.handleFormSubmit.bind(this),
  );
  readonly disableSubmission = computed(
    () =>
      this.form().invalid() ||
      this.form().submitting() ||
      this.coverageValidationLoading() ||
      (this.coverageRequest() !== undefined && !this.coverageValidation.hasValue()),
  );
  readonly FormConfig = FormConfig;

  readonly active = model<number>(-1);

  private async handleFormSubmit(): Promise<void> {
    const promises: Promise<ElectionCycle>[] = [];
    try {
      const newItems = new Set(this.newItems().map((cycle) => cycle.id));
      for (const formCycle of this.model()) {
        const cycle = new ElectionCycle(formCycle as Partial<ElectionCycle>);
        promises.push(newItems.has(cycle.id) ? this.itemService.create(cycle) : this.itemService.update(cycle));
      }
      await Promise.all(promises);
      this.electionCycleData.reload();
      let message: string;
      if (promises.length > 1) {
        message = 'Election cycles saved';
      } else if (newItems.size === 0) {
        message = 'Election cycle updated';
      } else {
        message = 'New election cycle added';
      }
      this.messageService.success(message);
      this.resetForm();
    } catch {
      this.messageService.error(`There was an error saving your election cycle${promises.length > 1 ? 's' : ''}`);
    }
  }

  addItem() {
    const newItem = ElectionCycle.createEmpty();
    this.newItems.update((items) => [...items, newItem]);
    this.model.update((cycles) => [...cycles, FormConfig.createInitialFormValue(newItem.id)]);
    this.editingRowKeys.update((ids) => ({ ...ids, [newItem.id]: true }));
  }

  editItem(cycle: ElectionCycle) {
    this.editingRowKeys.update((ids) => ({ ...ids, [cycle.id]: true }));
    this.model.update((cycles) => [
      ...cycles,
      {
        id: cycle.id,
        office: cycle.office,
        electionType: cycle.electionType,
        electionYear: cycle.electionYear,
        coverage: { ...cycle.coverage },
      },
    ]);
  }

  async deleteItem(cycle: ElectionCycle) {
    try {
      await this.itemService.delete(cycle);
      this.electionCycleData.reload();
      this.messageService.success(`Election cycle deleted`);
    } catch {
      this.messageService.error(`There was an error deleting your new election cycle`);
    }
  }

  resetForm() {
    this.editingRowKeys.set({});
    this.newItems.set([]);
    this.form().reset([]);
  }

  getFormIndex(id: string): number {
    return this.model().findIndex((cycle) => cycle.id === id);
  }
}
