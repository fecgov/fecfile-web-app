import { computed, Directive, inject, linkedSignal, resource, Signal, signal, viewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { ElectionCycleService } from '../election-cycle.service';
import { electionColumns } from './election-cycle-table.config';
import { ElectionCycle } from '../election-cycle.model';
import { ColumnDefinition } from 'app/shared/components/table/table.component';
import { BreakpointStore } from 'app/store/breakpoint.store';
import { TableAction } from 'app/shared/components/table-actions-button/table-actions';

@Directive()
export abstract class ElectionCycleTableComponent {
  protected electionCycleService = inject(ElectionCycleService);
  readonly breakpointStore = inject(BreakpointStore);

  readonly rowsPerPage = signal(5);
  readonly first = linkedSignal({ source: this.rowsPerPage, computation: () => 0 });
  readonly table = viewChild.required(Table);
  readonly params = computed(() => {
    const rows = this.rowsPerPage();
    return { page_size: rows, page: Math.floor(this.first() / rows) + 1, ordering: '-election_year,-start_date' };
  });
  readonly electionCycleData = resource({
    params: () => this.params(),
    loader: ({ params }) => this.electionCycleService.getTableData(params),
  });
  readonly totalItems = computed(() => this.electionCycleData.value()?.count ?? 0);

  readonly newItems = signal<ElectionCycle[]>([]);
  readonly items = computed(() => {
    const fetched = (this.electionCycleData.value()?.results as ElectionCycle[]) ?? [];
    const drafts = this.newItems();
    return [...drafts, ...fetched];
  });

  readonly columns: Signal<ColumnDefinition<ElectionCycle>[]> = computed(() => electionColumns(this.breakpointStore));

  readonly rowActions = [
    new TableAction('Edit', this.editItem.bind(this)),
    new TableAction('Delete', this.deleteItem.bind(this), (cycle) => !cycle.hasForm3),
  ];

  abstract editItem(cycle: ElectionCycle): void;
  abstract deleteItem(cycle: ElectionCycle): Promise<void>;
}
