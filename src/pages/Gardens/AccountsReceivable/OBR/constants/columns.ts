import { BaseColumn } from 'src/hooks/models';

export const ob_columns: BaseColumn[] = [
  {
    name: 'no',
    required: true,
    label: 'No.',
    align: 'center',
    field: 'no',
    sortable: false,
  },
  {
    name: 'disname',
    required: true,
    label: 'Name',
    align: 'left',
    field: 'disname',
    sortable: false,
  },
  {
    name: 'balance',
    required: true,
    label: 'Balance',
    align: 'right',
    field: 'balance',
    sortable: false,
  },
  {
    name: 'action',
    required: true,
    label: 'Actions',
    align: 'left',
    field: 'action',
  },
];
