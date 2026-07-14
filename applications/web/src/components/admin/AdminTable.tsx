import type { ReactNode } from 'react';

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  numeric?: boolean;
}

export function AdminTable<T extends { id: string }>({
  caption,
  columns,
  rows,
  empty,
}: {
  caption: string;
  columns: AdminTableColumn<T>[];
  rows: T[];
  empty?: ReactNode;
}) {
  if (rows.length === 0 && empty) {
    return <div className="ui-page-state">{empty}</div>;
  }
  return (
    <div className="ui-table-wrap">
      <table className="ui-table">
        <caption className="ui-sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={c.numeric ? 'ui-table__numeric' : undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="ui-table__row">
              {columns.map((c) => (
                <td key={c.key} className={c.numeric ? 'ui-table__numeric' : undefined}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
