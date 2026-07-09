import { BaseColumn } from 'src/hooks/models';

export const coa_columns: BaseColumn[] = [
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
    label: 'Account Code.',
    align: 'left',
    field: 'acctcode',
    sortable: false,
  },
  {
    name: 'acctname',
    required: true,
    label: 'Account Name.',
    align: 'left',
    field: 'acctname',
    sortable: false,
  },
];
