import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MessageService } from 'primeng/api';
import { CookieService } from 'ngx-cookie-service';

import { ElectionCycleService } from '../election-cycle.service';
import { BreakpointStore, ScreenSize } from '../../../store/breakpoint.store';
import { ElectionCycle } from '../election-cycle.model';
import { MessageWrapperService } from 'app/shared/services/message-wrapper.service';
import { ElectionCyclesListComponent } from './election-cycle-list.component';

describe('ElectionCyclesListComponent', () => {
  let component: ElectionCyclesListComponent;
  let fixture: ComponentFixture<ElectionCyclesListComponent>;
  let mockElectionCycleService: Partial<ElectionCycleService>;
  let mockBreakpointStore: Partial<BreakpointStore>;
  let messageService: MessageWrapperService;

  const mockCookieService: Partial<CookieService> = {
    get: vi.fn().mockReturnValue('mock-cookie'),
  };

  const mockDataResponse = {
    count: 2,
    results: [
      ElectionCycle.fromJson({
        id: '1',
        office: 'House',
        election_type: 'General',
        election_year: 2024,
        has_form3: true,
        start_date: '2023-01-01',
        end_date: '2024-11-05',
      }),
      ElectionCycle.fromJson({
        id: '2',
        office: 'House',
        election_type: 'General',
        election_year: 2022,
        has_form3: false,
        start_date: '2021-01-01',
        end_date: '2022-11-08',
      }),
    ],
  };

  beforeEach(async () => {
    mockElectionCycleService = {
      getTableData: vi.fn().mockResolvedValue(mockDataResponse),
      multiSave: vi.fn().mockResolvedValue([]),
      delete: vi.fn().mockResolvedValue(undefined),
    };

    mockBreakpointStore = {
      screenSize: signal<ScreenSize>('lg'),
      getColumnWidths: vi.fn().mockImplementation((config) => config.lg || config.sm),
    };

    await TestBed.configureTestingModule({
      imports: [ElectionCyclesListComponent],
      providers: [MessageWrapperService, MessageService, { provide: CookieService, useValue: mockCookieService }],
    })
      .overrideComponent(ElectionCyclesListComponent, {
        set: {
          providers: [
            { provide: ElectionCycleService, useValue: mockElectionCycleService },
            { provide: BreakpointStore, useValue: mockBreakpointStore },
          ],
        },
      })
      .compileComponents();

    messageService = TestBed.inject(MessageWrapperService);

    fixture = TestBed.createComponent(ElectionCyclesListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should load election cycles', () => {
      expect(mockElectionCycleService.getTableData).toHaveBeenCalledWith({
        page_size: 5,
        page: 1,
        ordering: '-election_year,-start_date',
      });
    });

    it('should display the fetched election cycles', () => {
      expect(component.items()).toEqual(mockDataResponse.results);
      expect(component.totalItems()).toBe(2);
    });
  });

  describe('Pagination', () => {
    it('should compute initial pagination parameters correctly', () => {
      expect(component.params()).toEqual({
        page_size: 5,
        page: 1,
        ordering: '-election_year,-start_date',
      });
    });

    it('should dynamically update params when pagination signals change', () => {
      component.rowsPerPage.set(10);
      component.first.set(10);

      expect(component.params()).toEqual({
        page_size: 10,
        page: 2,
        ordering: '-election_year,-start_date',
      });
    });

    it('should reset the first row when the page size changes', () => {
      component.first.set(10);
      component.rowsPerPage.set(10);

      expect(component.first()).toBe(0);
    });
  });

  describe('Columns', () => {
    it('should compute columns based on BreakpointStore', () => {
      const columns = component.columns();

      expect(columns).toHaveLength(6);
      expect(columns[0].field).toBe('office');
      expect(columns.find((column) => column.field === 'electionType')?.header).toBe('Cycle type');
      expect(mockBreakpointStore.getColumnWidths).toHaveBeenCalled();
    });

    it('should shorten header labels on small screens', () => {
      (mockBreakpointStore.screenSize as WritableSignal<ScreenSize>).set('sm');

      const columns = component.columns();

      expect(columns.find((column) => column.field === 'electionType')?.header).toBe('Type');
      expect(columns.find((column) => column.field === 'electionYear')?.header).toBe('Year');
    });
  });

  describe('Editing State', () => {
    it('should initially have no items being edited', () => {
      expect(component.isEditing()).toBe(false);
      expect(component.existingIds()).toBe('');
      expect(component.editingRowKeys()).toEqual({});
    });

    it('should add a new empty item and set its row to editing mode', () => {
      component.addItem();

      const newItems = component.newItems();
      const newItem = newItems[0];

      expect(newItems).toHaveLength(1);
      expect(newItem.id).toContain('temp');
      expect(component.editingRowKeys()[newItem.id]).toBe(true);
      expect(component.isEditing()).toBe(true);
      expect(component.existingIds()).toBe('');
    });

    it('should prepend new draft items to the fetched items', () => {
      component.addItem();

      expect(component.items()).toHaveLength(3);
      expect(component.items()[0].id).toContain('temp');
    });

    it('should populate the form when editing an existing cycle', () => {
      const existingCycle = mockDataResponse.results[0];

      component.editItem(existingCycle);

      expect(component.existingIds()).toBe('1');
      expect(component.editingRowKeys()).toEqual({ '1': true });
      expect(component.form().value()).toEqual(
        expect.arrayContaining([
          {
            id: '1',
            office: 'House',
            electionType: 'General',
            electionYear: 2024,
            coverage: existingCycle.coverage,
          },
        ]),
      );
    });

    it('should exclude temporary IDs from existingIds', () => {
      component.addItem();
      component.editItem(mockDataResponse.results[0]);

      expect(component.existingIds()).toBe('1');
    });

    it('should return the correct form index for an item', () => {
      component.addItem();
      component.editItem(mockDataResponse.results[0]);

      expect(component.getFormIndex('1')).toBe(1);
      expect(component.getFormIndex('missing')).toBe(-1);
    });

    it('should clear editing state and reset the form', () => {
      component.addItem();
      component.editItem(mockDataResponse.results[0]);

      component.resetForm();

      expect(component.newItems()).toHaveLength(0);
      expect(component.existingIds()).toBe('');
      expect(component.editingRowKeys()).toEqual({});
      expect(component.isEditing()).toBe(false);
      expect(component.model()).toEqual([]);
      expect(component.form().value()).toEqual([]);
    });
  });

  describe('Save Operations', () => {
    it('should save new cycles and display a success notification', async () => {
      component.addItem();

      const reloadSpy = vi.spyOn(component.electionCycleData, 'reload');
      const successSpy = vi.spyOn(messageService, 'success');

      await component['handleFormSubmit']();

      expect(mockElectionCycleService.multiSave).toHaveBeenCalledOnce();
      expect(reloadSpy).toHaveBeenCalledOnce();
      expect(successSpy).toHaveBeenCalledWith('New election cycle added');
      expect(component.model()).toEqual([]);
      expect(component.newItems()).toEqual([]);
    });

    it('should save multiple new cycles and use the plural success message', async () => {
      component.addItem();
      component.addItem();

      const successSpy = vi.spyOn(messageService, 'success');

      await component['handleFormSubmit']();

      expect(mockElectionCycleService.multiSave).toHaveBeenCalledOnce();
      expect(successSpy).toHaveBeenCalledWith('New election cycles added');
    });

    it('should save edited cycles and display a success notification', async () => {
      component.editItem(mockDataResponse.results[0]);

      const successSpy = vi.spyOn(messageService, 'success');

      await component['handleFormSubmit']();

      expect(mockElectionCycleService.multiSave).toHaveBeenCalledOnce();
      expect(successSpy).toHaveBeenCalledWith('Election cycle updated');
    });

    it('should use the plural success message when updating multiple cycles', async () => {
      component.editItem(mockDataResponse.results[0]);
      component.editItem(mockDataResponse.results[1]);

      const successSpy = vi.spyOn(messageService, 'success');

      await component['handleFormSubmit']();

      expect(successSpy).toHaveBeenCalledWith('Election cycles updated');
    });

    it('should display separate success notifications when creating and updating cycles', async () => {
      component.addItem();
      component.editItem(mockDataResponse.results[0]);

      const successSpy = vi.spyOn(messageService, 'success');

      await component['handleFormSubmit']();

      expect(successSpy).toHaveBeenCalledTimes(2);
      expect(successSpy).toHaveBeenNthCalledWith(1, 'New election cycle added');
      expect(successSpy).toHaveBeenNthCalledWith(2, 'Election cycle updated');
    });

    it('should display an error notification when saving fails', async () => {
      component.addItem();

      vi.mocked(mockElectionCycleService.multiSave!).mockRejectedValueOnce(new Error('Network Error'));

      const errorSpy = vi.spyOn(messageService, 'error');

      await component['handleFormSubmit']();

      expect(errorSpy).toHaveBeenCalledWith('There was an error saving your election cycle');
    });

    it('should use the plural error message when saving multiple cycles fails', async () => {
      component.addItem();
      component.addItem();

      vi.mocked(mockElectionCycleService.multiSave!).mockRejectedValueOnce(new Error('Network Error'));

      const errorSpy = vi.spyOn(messageService, 'error');

      await component['handleFormSubmit']();

      expect(errorSpy).toHaveBeenCalledWith('There was an error saving your election cycles');
    });
  });

  describe('Delete Operations', () => {
    it('should delete a cycle, reload the data, and display a success notification', async () => {
      const reloadSpy = vi.spyOn(component.electionCycleData, 'reload');
      const successSpy = vi.spyOn(messageService, 'success');

      await component.deleteItem(mockDataResponse.results[1]);

      expect(mockElectionCycleService.delete).toHaveBeenCalledWith(mockDataResponse.results[1]);
      expect(reloadSpy).toHaveBeenCalledOnce();
      expect(successSpy).toHaveBeenCalledWith('Election cycle deleted');
    });

    it('should display an error notification when deletion fails', async () => {
      vi.mocked(mockElectionCycleService.delete!).mockRejectedValueOnce(new Error('Network Error'));

      const errorSpy = vi.spyOn(messageService, 'error');

      await component.deleteItem(mockDataResponse.results[1]);

      expect(errorSpy).toHaveBeenCalledWith('There was an error deleting your new election cycle');
    });
  });
});
