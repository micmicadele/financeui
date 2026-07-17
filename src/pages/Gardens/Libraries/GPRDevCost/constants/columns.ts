import { BaseColumn } from 'src/hooks/models';
import { convertToPHP } from 'src/hooks/useCurrency';

export const gpr_columns: BaseColumn[] = [
  {
    name: 'bookcode',
    required: true,
    label: 'Book',
    align: 'left',
    field: 'bookcode',
    sortable: false,
  },
  {
    name: 'areaname',
    required: true,
    label: 'Area',
    align: 'left',
    field: 'areaname',
    sortable: true,
  },
  {
    name: 'expansion',
    required: true,
    label: 'Expansion',
    align: 'left',
    field: 'expansion',
    sortable: true,
  },
  {
    name: 'nyear',
    required: true,
    label: 'Year',
    align: 'center',
    field: 'nyear',
    sortable: true,
  },
  {
    name: 'gpr',
    required: true,
    label: 'GPR',
    align: 'right',
    field: 'gpr',
    sortable: false,
  },
  {
    name: 'devcost',
    required: true,
    label: 'Development Cost',
    align: 'right',
    field: 'devcost',
    format: (val) => `${convertToPHP(val)}`,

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
