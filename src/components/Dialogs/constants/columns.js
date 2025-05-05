export const columns = [
  {
    name: 'printout',
    required: true,
    label: 'Print-Out',
    align: 'left',
    field: 'printout',
    format: (val) => `${val}`,
    sortable: false,
  },
  {
    name: 'status',
    required: true,
    label: 'Status',
    align: 'center',
    field: 'status',
    format: (val) => `${val}`,
    sortable: true,
  },
];
