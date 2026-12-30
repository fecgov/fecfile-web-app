import { Injectable } from '@angular/core';
import type { Form6 } from '../models';
import { ReportService, ValidationCheckResponse } from './report.service';

@Injectable({
  providedIn: 'root',
})
export class Form6Service extends ReportService<Form6> {
  override apiEndpoint = '/reports/form-6';

  public async nameValidationCheck(fullName: string, excludeReportIds?: string): Promise<ValidationCheckResponse> {
    return await this.apiService.get<ValidationCheckResponse>(
      `${this.apiEndpoint}/validation_check/?name=${fullName}&exclude_ids=${excludeReportIds || ''}`,
    );
  }
}
