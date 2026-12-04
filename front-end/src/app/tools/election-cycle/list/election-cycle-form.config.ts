import { type Signal, type WritableSignal } from '@angular/core';
import {
  applyEach,
  form,
  PathKind,
  required,
  SchemaPath,
  validate,
  validateHttp,
  validateTree,
  ValidationError,
} from '@angular/forms/signals';
import {
  validateDate,
  validateDateAfter,
  validateDateOverlap,
} from 'app/shared/components/signal-inputs/date-input/date.validators';
import { validateYear } from 'app/shared/components/signal-inputs/number-input/number.input';
import { requiredMessage } from 'app/shared/utils/signal-schema.utils';
import { CookieService } from 'ngx-cookie-service';
import { environment } from 'environments/environment';
import type { OfficeType, ElectionType, Coverage } from '../election-cycle.model';
import { DateUtils } from 'app/shared/utils/date.utils';
import { getHeaders } from 'app/shared/services/api.service';
import { Form3 } from 'app/shared/models/reports/form-3.model';
import { CoverageValidationResponse } from './election-cycle-list.component';

export const officeOptions = [
  { label: 'House', value: 'House' },
  { label: 'Senate', value: 'Senate' },
];
export const electionTypeOptions = [
  { label: 'General', value: 'General' },
  { label: 'Special', value: 'Special' },
];

export type ElectionCycleFormModel = ElectionCycleForm[];
export type ElectionCycleForm = {
  id: string;
  office: OfficeType | null;
  electionType: ElectionType;
  electionYear: number | null;
  coverage: Coverage;
};

export function createElectionCycleForm(
  model: WritableSignal<ElectionCycleFormModel>,
  editingIds: Signal<string>,
  coverageValidation: Signal<CoverageValidationResponse | undefined>,
  coverageValidationLoading: Signal<boolean>,
  coverageValidationError: Signal<boolean>,
  cookieService: CookieService,
  onSubmit: () => Promise<void>,
) {
  return form(
    model,
    (path) => {
      validateLocalOverlap(path);
      applyEach(path, (cycle) => {
        required(cycle.office, { message: requiredMessage });
        required(cycle.electionType, { message: requiredMessage });
        required(cycle.electionYear, { message: requiredMessage });
        required(cycle.coverage.startDate, { message: requiredMessage });
        required(cycle.coverage.endDate, { message: requiredMessage });

        validateYear(cycle.electionYear);
        validateDate(cycle.coverage.startDate);
        validateDate(cycle.coverage.endDate);
        validateDateAfter(cycle.coverage);

        validateDateOverlap(cycle.coverage, `${environment.apiUrl}/election-cycles/check-overlap/`, cookieService, {
          message: 'This date overlaps with another election cycle.',
          get excludeIds() {
            return editingIds();
          },
        });
      });
    },
    {
      submission: {
        ignoreValidators: 'none',
        action: onSubmit,
      },
    },
  );
}

export function createInitialFormValue(id: string): ElectionCycleForm {
  return {
    id,
    office: null,
    electionType: 'General',
    electionYear: null,
    coverage: { startDate: null, endDate: null },
  };
}

function validateLocalOverlap(path: SchemaPath<ElectionCycleFormModel, 1, PathKind.Root>) {
  validateTree(path, (ctx) => {
    const cycles = ctx.value();
    const errors: ValidationError.WithFieldTree[] = [];

    for (let i = 0; i < cycles.length; i++) {
      const current = cycles[i];
      const currentStart = current.coverage.startDate;
      const currentEnd = current.coverage.endDate;
      if (currentStart === null || currentEnd === null) continue;

      for (let j = i + 1; j < cycles.length; j++) {
        const other = cycles[j];
        const otherStart = other.coverage.startDate;
        const otherEnd = other.coverage.endDate;
        if (otherEnd === null || otherStart === null) continue;

        if (DateUtils.areOverlapping(currentStart, currentEnd, otherStart, otherEnd)) {
          errors.push(
            {
              kind: 'overlap',
              fieldTree: ctx.fieldTree[i].coverage.startDate,
            },
            {
              kind: 'overlap',
              fieldTree: ctx.fieldTree[i].coverage.endDate,
            },
            {
              kind: 'overlap',
              fieldTree: ctx.fieldTree[j].coverage.startDate,
            },
            {
              kind: 'overlap',
              fieldTree: ctx.fieldTree[j].coverage.endDate,
            },
          );
        }
      }
    }

    return errors.length ? errors : null;
  });
}

function validateReports(
  path: SchemaPath<ElectionCycleFormModel, 1, PathKind.Root>,
  coverageValidation: Signal<CoverageValidationResponse | undefined>,
  coverageValidationLoading: Signal<boolean>,
  coverageValidationError: Signal<boolean>,
) {
  validate(path, () => {
    if (coverageValidationLoading()) {
      return null;
    }

    if (coverageValidationError()) {
      return {
        kind: 'serverError',
        message: 'Could not verify date coverage.',
      };
    }

    const response = coverageValidation();

    if (response && !response.valid) {
      return {
        kind: 'reportCoverage',
        message: 'The reports are no longer covered.',
      };
    }

    return null;
  });
}
