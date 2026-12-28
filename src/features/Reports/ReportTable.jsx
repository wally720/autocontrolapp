import './ReportTable.css';

const ReportTable = ({ label, columns, rows, className = '' }) => (
  <table className={`report-table ${className}`} role="table" aria-label={label}>
    <thead role="rowgroup">
      <tr role="row">
        {columns.map(({ title, amount }) => (
          <th key={title} scope="col" role="columnheader" className={amount ? 'report-amount' : undefined}>{title}</th>
        ))}
      </tr>
    </thead>
    <tbody role="rowgroup">
      {rows.map(({ id, cells }) => (
        <tr key={id} role="row">
          {columns.map(({ title, amount }, index) => (
            <td key={title} role="cell" className={amount ? 'report-amount' : undefined}>
              <span className="report-cell-label" aria-hidden="true">{title}</span>
              <div>{cells[index]}</div>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

export default ReportTable;
