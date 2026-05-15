interface Column {
  name: string;
  required: boolean;
  label: string;
  align: 'left' | 'center' | 'right';
  field: string;
  format: (val: string) => string;
  sortable: boolean;
}

export const columns: Column[] = [
  {
    name: 'menu_title',
    required: true,
    label: 'Title',
    align: 'left',
    field: 'menu_title',
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: 'menu_code',
    required: true,
    label: 'Code',
    align: 'right',
    field: 'menu_code',
    format: (val) => `${val}`,
    sortable: true,
  },
];

export const br_col: Column[] = [
  {
    name: 'branch_location',
    required: true,
    label: 'Branch',
    align: 'left',
    field: 'branch_location',
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: 'branch_code',
    required: true,
    label: 'Code',
    align: 'left',
    field: 'branch_code',
    format: (val) => `${val}`,
    sortable: true,
  },
];
