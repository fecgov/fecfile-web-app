import { Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  ChildFieldContext,
  debounce,
  hidden,
  maxLength,
  metadata,
  PathKind,
  required,
  schema,
  SchemaPathTree,
  validateAsync,
} from '@angular/forms/signals';
import { ReportTypes } from 'app/shared/models';
import { Type24_48 } from 'app/shared/models/reports/form-24.model';
import { Form24Service } from 'app/shared/services/form-24.service';
import { Form6Service } from 'app/shared/services/form-6.service';
import { ValidationCheckResponse } from 'app/shared/services/report.service';
import { PLACEHOLDER, requiredMessage } from 'app/shared/utils/signal-schema.utils';
import { from } from 'rxjs';

export interface ReportFormData {
  type: ReportTypes | '';
  f24Type: Type24_48 | null;
  name: string;
}

export const reportFormSchema = (form24Service: Form24Service, form6Service: Form6Service, excludeReportIds?: string) =>
  schema<ReportFormData>((schemaPath) => {
    required(schemaPath.type, { message: requiredMessage });

    hidden(schemaPath.f24Type, ({ valueOf }) => valueOf(schemaPath.type) !== ReportTypes.F24);
    required(schemaPath.f24Type, {
      message: requiredMessage,
      when: ({ valueOf }) => valueOf(schemaPath.type) === ReportTypes.F24,
    });

    hidden(
      schemaPath.name,
      ({ valueOf }) =>
        !hasName(valueOf(schemaPath.type)) ||
        (valueOf(schemaPath.type) === ReportTypes.F24 && valueOf(schemaPath.f24Type) === null),
    );
    required(schemaPath.name, {
      message: requiredMessage,
      when: ({ valueOf }) => hasName(valueOf(schemaPath.type)),
    });
    maxLength(schemaPath.name, 40, { message: 'This field cannot contain more than 40 alphanumeric characters.' });

    debounce(schemaPath.name, 500);
    metadata(schemaPath.name, PLACEHOLDER, () => 'Provide a custom report name');
    validateName(schemaPath, form24Service, form6Service, excludeReportIds);
  });

export const buildF24Name = (type: Type24_48, name: string) => `${type}-Hour: ${name}`;

const requiresName = new Set<ReportTypes | ''>([ReportTypes.F24, ReportTypes.F6]);
const hasName = (type: ReportTypes | '') => requiresName.has(type);

const validateName = (
  schemaPath: SchemaPathTree<ReportFormData, PathKind.Root>,
  form24Service: Form24Service,
  form6Service: Form6Service,
  excludeReportIds?: string,
) => {
  const nameValidationCheck = (name: string, type: ReportTypes | ''): Promise<ValidationCheckResponse> => {
    if (type === ReportTypes.F24) {
      return form24Service.nameValidationCheck(name, excludeReportIds);
    } else if (type === ReportTypes.F6) {
      return form6Service.nameValidationCheck(`Form 6: ${name}`, excludeReportIds);
    } else {
      return Promise.resolve({ valid: true });
    }
  };
  interface NameValidationParams {
    name: string;
    type: ReportTypes | '';
    f24Type: Type24_48 | null;
  }
  const createNameResource = (nameReportIdsSignal: Signal<NameValidationParams | undefined>) =>
    rxResource({
      params: () => {
        const params = nameReportIdsSignal();
        if (params?.type === '' || (params?.type === ReportTypes.F24 && !params.f24Type)) return undefined;
        return params;
      },
      stream: ({ params: { name, type } }) => from(nameValidationCheck(name, type)),
    });

  return validateAsync(schemaPath.name, {
    params: (ctx: ChildFieldContext<string | null>) => {
      const type = ctx.valueOf(schemaPath.type);
      const name = ctx.value() ?? '';
      const f24Type = ctx.valueOf(schemaPath.f24Type);

      return {
        name: type === ReportTypes.F24 && f24Type ? buildF24Name(f24Type, name) : name,
        type,
        f24Type,
      };
    },
    factory: createNameResource,
    onSuccess: (response: { valid: boolean }) =>
      response.valid
        ? null
        : {
            kind: 'exists',
            message: 'This name is already in use. Please choose a different name.',
          },
    onError: () => ({
      kind: 'requestFailed',
      message: 'Unable to reach server to validate.',
    }),
  });
};
