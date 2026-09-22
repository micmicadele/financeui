import { BaseColumn } from 'src/hooks/models';

export const budget_columns: BaseColumn[] = [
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
    name: 'amount',
    required: true,
    label: 'Amount',
    align: 'right',
    field: 'amount',
    sortable: false,
  },
];
