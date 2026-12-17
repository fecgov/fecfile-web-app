import { TemplateRef } from '@angular/core';
import { DateUtils } from 'app/shared/utils/date.utils';
import { BreakpointStore, ScreenSize } from 'app/store/breakpoint.store';
import type { ColumnDefinition, TableBodyContext } from 'app/shared/components/table/table.component';
import { ElectionCycle } from 'app/tools/election-cycle/election-cycle.model';
import { LineSummary } from './base-summary.component';
import { Form3 } from 'app/shared/models/reports/form-3.model';
import { BaseForm3 } from 'app/shared/models/reports/base-form-3';

type Form3Column = 'lineNumber' | 'description' | 'columnA' | 'columnB';
type Form3SColumn = 'lineNumber' | 'description' | 'columnA' | 'columnB' | 'columnC';
type Form3ColumnWidthMap = Record<Form3Column, string>;
type Form3SColumnWidthMap = Record<Form3SColumn, string>;
const FORM_3_COLUMN_WIDTH_CONFIG: Partial<Record<ScreenSize, Form3ColumnWidthMap>> = {
  sm: {
    lineNumber: '0',
    description: 'remainder',
    columnA: '130px',
    columnB: '162px',
  },
  md: {
    lineNumber: '72px',
    description: 'remainder',
    columnA: '130px',
    columnB: '162px',
  },
  lg: {
    lineNumber: '72px',
    description: 'remainder',
    columnA: '130px',
    columnB: '162px',
  },
  xl: {
    lineNumber: '72px',
    description: 'remainder',
    columnA: '130px',
    columnB: '162px',
  },
  xxl: {
    lineNumber: '72px',
    description: 'remainder',
    columnA: '130px',
    columnB: '162px',
  },
} as const;
const FORM_3S_COLUMN_WIDTH_CONFIG: Partial<Record<ScreenSize, Form3SColumnWidthMap>> = {
  sm: {
    lineNumber: '8.45%',
    description: '37.09%',
    columnA: '15.26%',
    columnB: '19.6%',
    columnC: '19.6%',
  },
  md: {
    lineNumber: '7.95%',
    description: '26.14%%',
    columnA: '18.47%',
    columnB: '23.72%',
    columnC: '23.72%',
  },
  lg: {
    lineNumber: '8.67%',
    description: '36.87%',
    columnA: '15.26%',
    columnB: '19.6%',
    columnC: '19.6%',
  },
  xl: {
    lineNumber: '8.67%',
    description: '36.87%',
    columnA: '15.26%',
    columnB: '19.6%',
    columnC: '19.6%',
  },
  xxl: {
    lineNumber: '7%',
    description: '48.88%',
    columnA: '12.38%',
    columnB: '15.87%',
    columnC: '15.87%',
  },
} as const;

export function buildColumns(
  type: 'F3' | 'F3X' | 'F3S',
  descriptionTemplate: TemplateRef<TableBodyContext<LineSummary>>,
  breakpointStore: BreakpointStore,
  report: BaseForm3,
) {
  const widths = breakpointStore.getColumnWidths(
    type === 'F3S' ? FORM_3S_COLUMN_WIDTH_CONFIG : FORM_3_COLUMN_WIDTH_CONFIG,
  );

  const columns: ColumnDefinition<LineSummary>[] = [
    { field: 'lineNumber', header: 'Line', width: widths.lineNumber, cssClass: 'line-column' },
    {
      field: 'description',
      header: 'Description',
      bodyTpl: descriptionTemplate,
      cssClass: 'description-column',
    },
    {
      field: 'columnA',
      header: 'This Period',
      width: widths.columnA,
      cssClass: 'column-a',
      pipes: ['currency'],
    },
    {
      field: 'columnB',
      header: columnBTitle((report as Form3).electionCycle, type),
      width: widths.columnB,
      cssClass: 'column-b',
      pipes: ['currency'],
    },
  ];
  if (type === 'F3S') {
    columns.push({
      field: 'columnC',
      header: columnCTitle(report as Form3),
      width: (widths as Form3SColumnWidthMap).columnC,
      cssClass: 'column-c',
      pipes: ['currency'],
    });
  }
  return columns;
}

function columnBTitle(electionCycle: ElectionCycle | undefined | null, type: 'F3' | 'F3X' | 'F3S') {
  switch (type) {
    case 'F3':
      return 'Election Cycle-to-Date';
    case 'F3X':
      return 'Calendar Year-to-Date';
    case 'F3S':
      return `Election Cycle Total as of ${DateUtils.convertDateToSlashFormat(electionCycle?.coverage.endDate)}`;
  }
}
function columnCTitle(report: Form3): string {
  return `Total for ${DateUtils.convertDateToSlashFormat(report.nextElectionCycle!.coverage.startDate)} through ${DateUtils.convertDateToSlashFormat(report.coverage_through_date)}`;
}
