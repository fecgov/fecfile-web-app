import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { AddCommitteeMemberDialogComponent } from 'app/shared/components/committee-member-dialog/add-committee-member-dialog.component';
import { CommitteeMember } from 'app/shared/models';
import { CommitteeMemberService } from 'app/shared/services/committee-member.service';
import { testMockStore } from 'app/shared/utils/unit-test.utils';
import { selectUserLoginData } from 'app/store/user-login-data.selectors';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { ManageCommitteeComponent } from './manage-committee.component';

@Component({
  imports: [ManageCommitteeComponent],
  standalone: true,
  template: `<app-manage-committee />`,
})
class TestHostComponent {
  component = viewChild.required(ManageCommitteeComponent);
  visible = false;

  member = CommitteeMember.fromJSON({ role: 'MANAGER', email: 'test@test.com' });
}

describe('ManageCommitteeComponent', () => {
  let component: ManageCommitteeComponent;
  let host: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  const johnSmith = CommitteeMember.fromJSON({
    first_name: 'John',
    last_name: 'Smith',
    email: 'JS_Test@test.com',
    role: 'COMMITTEE_ADMINISTRATOR',
    is_active: true,
    id: 'TEST',
  });
  let mockStore: MockStore;

  let committeeMembers: CommitteeMember[];
  let service: CommitteeMemberService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ToastModule,
        TableModule,
        ToolbarModule,
        DialogModule,
        ConfirmDialogModule,
        ManageCommitteeComponent,
        AddCommitteeMemberDialogComponent,
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        ConfirmationService,
        MessageService,
        FormBuilder,
        provideMockStore(testMockStore()),
        CommitteeMemberService,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    service = TestBed.inject(CommitteeMemberService);
    mockStore = TestBed.inject(MockStore);
    mockStore.overrideSelector(selectUserLoginData, johnSmith);
    fixture = TestBed.createComponent(TestHostComponent);
    committeeMembers = [
      johnSmith,
      CommitteeMember.fromJSON({
        first_name: 'test_first_name',
        last_name: 'test_last_name',
        email: 'test_email@testhost.com',
        role: 'COMMITTEE_ADMINISTRATOR',
        is_active: true,
      }),
    ];

    host = fixture.componentInstance;
    component = host.component();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('#addItem opens the dialog to add an item', () => {
    component.isNewItem = false;
    component.addItem();
    expect(component.isNewItem).toBe(true);
  });

  it('#editItem opens the dialog to edit an item', () => {
    component.isNewItem = true;
    component.editItem(committeeMembers[0]);
    expect(component.isNewItem).toBe(false);
  });

  it('should open edit mode and set member', () => {
    component.openEdit(committeeMembers[0]);

    expect(component.member).toEqual(committeeMembers[0]);
    expect(component.editVisible()).toBe(true);
  });

  it('should call loadTableItems, show success message, and close detail', () => {
    vi.spyOn(component, 'loadTableItems');
    const messageSpy = vi.spyOn(component.messageService, 'add');

    component.roleEdited();

    expect(component.loadTableItems).toHaveBeenCalledWith();
    expect(messageSpy).toHaveBeenCalledWith({
      severity: 'success',
      summary: 'Successful',
      detail: 'Role Updated',
    });
    expect(component.detailVisible()).toBe(false);
  });

  it("the Committee Member's names should be correct", () => {
    const name = `${committeeMembers[0].last_name}, ${committeeMembers[0].first_name}`;
    expect(name).toBe('Smith, John');
  });

  it('should not be able to remove self from committee', () => {
    expect(component.isCurrentUser(committeeMembers[0])).toBe(true);
    expect(component.isCurrentUser(committeeMembers[1])).toBe(false);
  });

  it('should not be able to remove committee admin if less than 3 committee admins', () => {
    committeeMembers.push(
      CommitteeMember.fromJSON({
        first_name: 'Man',
        last_name: 'Agar',
        email: 'manager@test.com',
        role: 'MANAGER',
        is_active: true,
      }),
    );

    expect(component.canEditMember(committeeMembers[0])).toBe(false); // Admin
    expect(component.canEditMember(committeeMembers[1])).toBe(false); // Admin
    expect(component.canEditMember(committeeMembers[2])).toBe(true); // Manager
  });

  it('should do it', () => {
    vi.spyOn(component, 'adminCount').mockReturnValue(3);
    committeeMembers.push(
      CommitteeMember.fromJSON({
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'JD_Test@test.com',
        role: 'COMMITTEE_ADMINISTRATOR',
        is_active: true,
      }),
    );

    expect(component.canEditMember(committeeMembers[0])).toBe(false);
    expect(component.canEditMember(committeeMembers[1])).toBe(true);
    expect(component.canEditMember(committeeMembers[2])).toBe(true);
  });

  it('should confirm before delete', () => {
    const confirmSpy = vi.spyOn(component.confirmationService, 'confirm');
    component.confirmDelete(committeeMembers[0]);
    expect(confirmSpy).toHaveBeenCalled();
  });

  it('should delete member', async () => {
    const messageSpy = vi.spyOn(component.messageService, 'add');
    const deleteSpy = vi.spyOn(service, 'delete').mockImplementation(async (member: CommitteeMember) => {
      committeeMembers = committeeMembers.filter((m) => m.email !== member.email);
      return null;
    });
    await component.deleteItem(committeeMembers[0]);

    expect(deleteSpy).toHaveBeenCalledWith(johnSmith);
    expect(messageSpy).toHaveBeenCalledWith({
      severity: 'success',
      summary: 'Success',
      detail: 'Successfully removed user from committee',
      life: 3000,
    });
  });

  it('should show error on fail', async () => {
    const messageSpy = vi.spyOn(component.messageService, 'add');
    const deleteSpy = vi.spyOn(service, 'delete').mockImplementation(() => {
      throw new Error('Failed');
    });
    await component.deleteItem(committeeMembers[0]);

    expect(deleteSpy).toHaveBeenCalledWith(johnSmith);
    expect(messageSpy).toHaveBeenCalledWith({
      severity: 'error',
      summary: 'Error',
      detail: 'There was an error removing the user from the committee',
      life: 3000,
    });
  });

  it('should not error if member is missing email', async () => {
    const isCurrentUser = component.isCurrentUser(
      CommitteeMember.fromJSON({
        first_name: 'No',
        last_name: 'Email',
        email: undefined,
        role: 'COMMITTEE_ADMINISTRATOR',
        is_active: true,
      }),
    );
    expect(isCurrentUser).toBe(false);
  });
});
