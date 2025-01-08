const csvContent = (data: object[], column: string) => {
  const headers = Object.keys(data[0]) as (keyof object)[];
  const rows = data.map((row) =>
    headers.map((header) => JSON.stringify(row[header] || '')).join(',')
  );
  return [column, ...rows].join('\n');
};

export const downloadCSV = (
  filename: string,
  data: object[],
  column: string
): void => {
  const blob = new Blob([csvContent(data, column)], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

// --- DI KO PA MAGAWANG TS YUNG GIVEN NI QUASAR KAYA YUNG SA TAAS GAMIT KO MUNA

// export const wrapCsvValue = (
//   val: any,
//   formatFn?: (value: any, row: object) => string,
//   row?: object
// ): string => {
//   let formatted = formatFn !== undefined ? formatFn(val, row!) : val;
//   formatted =
//     formatted === undefined || formatted === null ? '' : String(formatted);
//   formatted = formatted.split('"').join('""');
//   return `"${formatted}"`;
// };

// export const exportTable = (columns: BaseColumn[], rows: object[]) => {
//   const content = [
//     columns.map((col) => wrapCsvValue(col.label)),
//     ...rows.map((row) =>
//       columns
//         .map((col) => wrapCsvValue(col.field(row), col.format, row))
//         .join(',')
//     ),
//   ].join('\r\n');

//   const status = exportFile('table-export.csv', content, 'text/csv');

//   if (status !== true) {
//     $q.notify({
//       message: 'Browser denied file download...',
//       color: 'negative',
//       icon: 'warning',
//     });
//   }
// };
