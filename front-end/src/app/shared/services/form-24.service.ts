import { Injectable } from '@angular/core';
import type { Form24 } from '../models';
import { ReportService, ValidationCheckResponse } from './report.service';

@Injectable({
  providedIn: 'root',
})
export class Form24Service extends ReportService<Form24> {
  override apiEndpoint = '/reports/form-24';

  public async nameValidationCheck(fullName: string, excludeReportIds?: string): Promise<ValidationCheckResponse> {
    return await this.apiService.get<ValidationCheckResponse>(
      `${this.apiEndpoint}/validation_check/?name=${fullName}&exclude_ids=${excludeReportIds || ''}`,
    );
  }
}
