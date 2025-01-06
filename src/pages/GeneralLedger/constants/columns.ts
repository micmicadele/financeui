import { BaseColumn } from 'src/hooks/models';

export const bal_columns: BaseColumn[] = [
  {
    name: 'no',
    required: true,
    label: 'No.',
    align: 'center',
    field: 'no',
    sortable: false,
  },
  {
    name: 'acctcode',
    required: true,
    label: 'Account Code',
    align: 'left',
    field: 'acctcode',
    sortable: false,
  },
  {
    name: 'acctname',
    required: true,
    label: 'Account Title',
    align: 'left',
    field: 'acctname',
    sortable: false,
  },
  {
    name: 'debit',
    required: true,
    label: 'Debit',
    align: 'right',
    field: 'debit',
    sortable: false,
  },
  {
    name: 'credit',
    required: true,
    label: 'Credit',
    align: 'right',
    field: 'credit',
    sortable: false,
  },
];
