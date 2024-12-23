import { BaseColumn } from 'src/hooks/models';

export const soi_columns: BaseColumn[] = [
  {
    name: 'acctname',
    required: true,
    label: 'Particulars',
    align: 'left',
    field: 'acctname',
    sortable: false,
  },
  {
    name: 'acctcode',
    required: true,
    label: 'Reference',
    align: 'center',
    field: 'acctcode',
    sortable: false,
  },
  {
    name: 'sched',
    required: true,
    label: 'Schedule',
    align: 'center',
    field: 'sched',
    sortable: false,
  },
  {
    name: 'view',
    required: true,
    label: 'View ME',
    align: 'left',
    field: 'action',
  },
];

export const sfp_columns: BaseColumn[] = [
  {
    name: 'acctname',
    required: true,
    label: 'Particulars',
    align: 'left',
    field: 'acctname',
    sortable: false,
  },
  {
    name: 'acctcode',
    required: true,
    label: 'Reference',
    align: 'center',
    field: 'acctcode',
    sortable: false,
  },
  {
    name: 'sched',
    required: true,
    label: 'Schedule',
    align: 'center',
    field: 'sched',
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
