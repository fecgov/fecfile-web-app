import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Form3X } from 'app/shared/models/reports/form-3x.model';
import { AccordionModule } from 'primeng/accordion';
import { provideMockStore } from '@ngrx/store/testing';
import {
  testF3,
  testMockStore,
  testNavigationEvent,
  testPAC,
  testPTY,
  testUserLoginData,
} from 'app/shared/utils/unit-test.utils';
import { TransactionTypePickerComponent } from './transaction-type-picker.component';
import { BehaviorSubject, of } from 'rxjs';
import { ScheduleCTransactionTypes } from 'app/shared/models/schc-transaction.model';
import { ScheduleDTransactionTypes } from 'app/shared/models/schd-transaction.model';
import { ReportTypes } from 'app/shared/models/reports/report.model';
import { ScheduleATransactionTypes } from 'app/shared/models/scha-transaction.model';
import { ScheduleBTransactionTypes } from 'app/shared/models/schb-transaction.model';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Disbursement, LoansAndDebts, Receipt } from 'app/shared/models/transaction-group';
import { selectActiveReport } from 'app/store/active-report.selectors';
import { selectNavigationEvent } from 'app/store/navigation-event.selectors';
import { selectUserLoginData } from 'app/store/user-login-data.selectors';
import { CommitteeStore } from 'app/committee/committee.store';
import { Form3 } from 'app/shared/models/reports/form-3.model';

describe('TransactionTypePickerComponent', () => {
  let component: TransactionTypePickerComponent;
  let fixture: ComponentFixture<TransactionTypePickerComponent>;

  describe('f3x', () => {
    const routeParams$ = new BehaviorSubject({ category: 'receipt' });
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [AccordionModule, TransactionTypePickerComponent],
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          provideRouter([]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                data: {
                  report: Form3X.fromJSON({
                    report_type: ReportTypes.F3X,
                  }),
                },
              },
              params: routeParams$.asObservable(),
              queryParamMap: of({ get: (key: string) => (key === 'param1' ? 'value1' : undefined) }),
            },
          },
          provideMockStore(testMockStore()),
        ],
      }).compileComponents();
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(TransactionTypePickerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });

    it('test utility testPAC() returns a PAC committee', () => {
      const pac = testPAC();
      expect(pac.isPAC).toBe(true);
      expect(pac.isPTY).toBe(false);
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should change for disbursement category', () => {
      routeParams$.next({ category: 'disbursement' });
      fixture.detectChanges();

      const groups = component.transactionGroups();
      expect(groups[0]).toBe(Disbursement[0]);

      const refundTypes = component.transactionTypes().get(Disbursement[3]);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID);
      expect(
        component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION),
      ).toBe(false);
      expect(
        component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID),
      ).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID)).toBe(false);
    });

    it('should change for loans and debts category', () => {
      routeParams$.next({ category: 'loans-and-debts' });
      const groups = component.transactionGroups();
      expect(groups[0]).toBe(LoansAndDebts[0]);

      let types = component.transactionTypes().get(groups[0]);
      expect(types![0]).toBe(ScheduleCTransactionTypes.LOAN_RECEIVED_FROM_INDIVIDUAL);
      types = component.transactionTypes().get(groups[1]);
      expect(types![0]).toBe(ScheduleDTransactionTypes.DEBT_OWED_BY_COMMITTEE);
    });

    it('should set the title correctly', () => {
      routeParams$.next({ category: 'receipt' });
      expect(component.title()).toEqual('Add a receipt');
      routeParams$.next({ category: 'disbursement' });
      expect(component.title()).toEqual('Add a disbursement');
      routeParams$.next({ category: 'loans-and-debts' });
      expect(component.title()).toEqual('Add loans and debts');
    });

    it('should limit by PACRestricted if Committee type is PAC', () => {
      routeParams$.next({ category: 'receipt' });
      const types = component.transactionTypes().get(Receipt[2]);
      expect(types!.includes(ScheduleATransactionTypes.IN_KIND_TRANSFER_FEDERAL_ELECTION_ACTIVITY)).toBe(false);
    });

    it('should limit by PTY_ONLY if Committee type is PTY', () => {
      routeParams$.next({ category: 'receipt' });
      const types = component.transactionTypes().get(Receipt[4]);
      expect(types!.includes(ScheduleATransactionTypes.INDIVIDUAL_RECEIPT_NON_CONTRIBUTION_ACCOUNT)).toBe(false);
    });
  });

  describe('f3', () => {
    let routeParams$: BehaviorSubject<{
      category: string;
    }>;
    const store = testMockStore();
    store.selectors = [
      { selector: selectUserLoginData, value: testUserLoginData() },
      { selector: selectActiveReport, value: testF3() },
      { selector: selectNavigationEvent, value: testNavigationEvent() },
    ];
    beforeEach(async () => {
      routeParams$ = new BehaviorSubject({ category: 'receipt' });

      await TestBed.configureTestingModule({
        imports: [AccordionModule, TransactionTypePickerComponent],
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          provideRouter([]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                data: {
                  report: Form3.fromJSON({
                    report_type: ReportTypes.F3,
                  }),
                },
              },
              params: routeParams$.asObservable(),
              queryParamMap: of({ get: (key: string) => (key === 'param1' ? 'value1' : undefined) }),
            },
          },
          provideMockStore(store),
        ],
      }).compileComponents();
      const committeeStore = TestBed.inject(CommitteeStore);
      committeeStore.setCommittee(testPTY());
    });

    beforeEach(() => {
      fixture = TestBed.createComponent(TransactionTypePickerComponent);
      component = fixture.componentInstance;
      vi.spyOn(component, 'showTransaction').mockReturnValue(true);

      fixture.detectChanges();
    });

    it('should change for disbursement category', () => {
      routeParams$.next({ category: 'disbursement' });
      fixture.detectChanges();

      expect(component.isF3()).toBe(true);

      const groups = component.transactionGroups();
      expect(groups.length).toBe(5);

      const gf = groups.filter((g) => component.hasTransactions().get(g));
      expect(gf.length).toBe(4);

      const transTypes = component.transactionTypes();
      const registeredFilerTypes = transTypes.get(Disbursement[1]);
      expect(registeredFilerTypes?.length).toBe(4);

      const refundTypes = transTypes.get(Disbursement[3]);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID);
      expect(
        component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION),
      ).toBe(false);
      expect(
        component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID),
      ).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION)).toBe(false);
      expect(component.isTransactionDisabled(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID)).toBe(false);
    });

    it('should show Form 3 Unregistered Organization and Tribal refunds regardless of PAC/PTY committee type', () => {
      const committeeStore = TestBed.inject(CommitteeStore);
      committeeStore.setCommittee(testPAC());
      routeParams$.next({ category: 'disbursement' });
      fixture.detectChanges();

      const refundTypes = component.transactionTypes().get(Disbursement[3]);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_RECEIPT_FROM_UNREGISTERED_ORGANIZATION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_TRIBAL_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PAC_CONTRIBUTION_VOID);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION);
      expect(refundTypes).toContain(ScheduleBTransactionTypes.REFUND_PARTY_CONTRIBUTION_VOID);
    });

    it('offers in-kind contributions from candidates on Form 3', () => {
      routeParams$.next({ category: 'receipt' });

      const individualFilerTypes = component.transactionTypes().get(Receipt[0]) ?? [];
      expect(individualFilerTypes).toContain(ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE);
      expect(component.transactionTypes().get(Receipt[1]) ?? []).not.toContain(
        ScheduleATransactionTypes.IN_KIND_CONTRIBUTION_FROM_CANDIDATE,
      );
    });
  });
});
