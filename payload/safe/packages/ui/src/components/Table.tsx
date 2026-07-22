import type { ReactNode } from 'react';

import { cx } from '../utils/cx';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: 'start' | 'center' | 'end';
  width?: string;
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: ReactNode;
  caption?: string;
  className?: string;
}

export function Table<T>({ columns, rows, rowKey, empty, caption, className }: TableProps<T>) {
  return (
    <div className={cx('ui-table-wrap', className)}>
      <table className="ui-table">
        {caption ? <caption className="ui-table__caption">{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={{ textAlign: col.align ?? 'start', width: col.width }}
                className="ui-table__th"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="ui-table__empty">
                {empty ?? 'No data available.'}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="ui-table__row">
                {columns.map((col) => (
                  <td key={col.key} style={{ textAlign: col.align ?? 'start' }} className="ui-table__td">
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
