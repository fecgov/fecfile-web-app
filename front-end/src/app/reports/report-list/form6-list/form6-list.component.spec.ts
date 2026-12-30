import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ScannedActionsSubject } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { FormTypeDialogComponent } from 'app/reports/form-type-dialog/form-type-dialog.component';
import { ROUTES } from 'app/routes';
import { Form6, ReportStatus, ReportTypes } from 'app/shared/models';
import { ApiService } from 'app/shared/services/api.service';
import { ReportService } from 'app/shared/services/report.service';
import { testMockStore } from 'app/shared/utils/unit-test.utils';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Dialog, DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { ReportListComponent } from '../report-list.component';
import { Form6ListComponent } from './form6-list.component';

describe('Form6ListComponent', () => {
  let component: Form6ListComponent;
  let fixture: ComponentFixture<Form6ListComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableModule, ToolbarModule, DialogModule, ReportListComponent, FormTypeDialogComponent, Dialog],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ReportService,
        ConfirmationService,
        MessageService,
        ApiService,
        ScannedActionsSubject,
        provideRouter(ROUTES),
        provideMockStore(testMockStore()),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(Form6ListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('edit a F6 should go to F6 edit page', async () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    const item: Form6 = Form6.fromJSON({
      id: '99',
      report_type: ReportTypes.F6,
      report_status: ReportStatus.IN_PROGRESS,
    });
    expect(item.canEdit).toBe(true);
    await component.editItem(item);
    expect(navigateSpy).toHaveBeenCalledWith('/reports/transactions/report/99/list');
  });
});
