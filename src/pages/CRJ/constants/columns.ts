import { BaseColumn } from 'src/hooks/models';

export const crj_columns: BaseColumn[] = [
  {
    name: 'ornumber',
    required: true,
    label: 'OR Number.',
    align: 'center',
    field: 'ornumber',
    sortable: false,
  },
  {
    name: 'ordate',
    required: true,
    label: 'OR Date.',
    align: 'center',
    field: 'ordate',
    sortable: false,
  },
  {
    name: 'contractnumber',
    required: true,
    label: 'Contract Number',
    align: 'left',
    field: 'contractnumber',
    sortable: false,
  },
  {
    name: 'payee',
    required: true,
    label: 'Payee',
    align: 'left',
    field: 'payee',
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
  {
    name: 'action',
    required: true,
    label: ' ',
    align: 'left',
    field: 'action',
  },
];
