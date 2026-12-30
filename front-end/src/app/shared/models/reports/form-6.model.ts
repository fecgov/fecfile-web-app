import { MenuInfo, ReportSidebarSection } from 'app/layout/sidebar/menu-info';
import { plainToInstance, Transform } from 'class-transformer';
import { environment } from 'environments/environment';
import { schema as f6Schema } from 'fecfile-validate/fecfile_validate_js/dist/F6';
import { MenuItem } from 'primeng/api';
import { BaseModel } from '../base.model';
import { Report, ReportStatus, ReportTypes } from './report.model';

export enum F6FormTypes {
  F6N = 'F6N',
  F6A = 'F6A',
}

export class Form6 extends Report {
  schema = f6Schema;
  report_type = ReportTypes.F6;
  form_type = F6FormTypes.F6N;
  name?: string;

  get formLabel() {
    return 'Form 6';
  }

  override get canAmend(): boolean {
    return false;
  }

  @Transform(BaseModel.dateTransform) original_amendment_date: Date | undefined;
  treasurer_last_name: string | undefined;
  treasurer_first_name: string | undefined;
  treasurer_middle_name: string | undefined;
  treasurer_prefix: string | undefined;
  treasurer_suffix: string | undefined;
  @Transform(BaseModel.dateTransform) date_signed: Date | undefined;

  static fromJSON(json: unknown): Form6 {
    return plainToInstance(Form6, json);
  }

  getMenuItems(sidebarSection: ReportSidebarSection, isEditable: boolean): MenuItem[] {
    const transactionItems: MenuItem[] = [
      MenuInfo.manageTransactions(this),
      {
        label: 'Add a contribution or loan receipt',
        routerLink: `/reports/f6/report/${this.id}/transactions/select/contributions-or-loans`,
      },
    ];

    const menuItems = [
      MenuInfo.enterTransaction(sidebarSection, isEditable, transactionItems),
      MenuInfo.reviewTransactions(sidebarSection, this, isEditable),
      MenuInfo.reviewReport(sidebarSection, [
        MenuInfo.printPreview(this),
        MenuInfo.addReportLevelMenu(this, isEditable),
      ]),
      MenuInfo.submitReport(sidebarSection, this, isEditable, 'SIGN & SUBMIT'),
    ];

    if (this.report_status === ReportStatus.IN_PROGRESS || this.report_status === ReportStatus.SUBMIT_FAILURE) {
      const items = [MenuInfo.editReport(sidebarSection, this, 'Edit report details')];
      if (environment.manualReportVersion) items.push(MenuInfo.updateVersion(sidebarSection, this));
      menuItems.unshift({
        label: 'REPORT DETAILS',
        expanded: sidebarSection === ReportSidebarSection.EDIT,
        items,
      });
    }

    return menuItems;
  }
}
