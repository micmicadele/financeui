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
];

export const add_balance_columns: BaseColumn[] = [
  {
    name: 'no',
    required: true,
    label: 'Reference No.',
    align: 'center',
    field: 'no',
    sortable: false,
  },

  {
    name: 'date',
    required: true,
    label: 'Reference Date',
    align: 'center',
    field: 'date',
    sortable: true,
  },

  {
    name: 'doc',
    required: true,
    label: 'Reference Document',
    align: 'center',
    field: 'doc',
    sortable: false,
  },

  {
    name: 'remarks',
    required: true,
    label: 'Particulars',
    align: 'center',
    field: 'remarks',
    sortable: false,
  },

  {
    name: 'amount',
    required: true,
    label: 'Amount',
    align: 'center',
    field: 'amount',
    sortable: false,
  },
  {
    name: 'action',
    required: true,
    label: 'Action',
    align: 'left',
    field: 'action',
  },
];
