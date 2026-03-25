
export const pcvCols = [
  {
    name: "Date",
    required: true,
    label: "Date",
    align: "left",
    field: "Date",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "PCVNum",
    required: true,
    label: "PCV Number",
    align: "left",
    field: "PCVNum",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Payee",
    required: true,
    label: "Payee",
    align: "left",
    field: "Payee",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "VP",
    required: true,
    label: "Amount",
    align: "left",
    field: "VP",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "AcctCode",
    required: true,
    label: "Acct Code",
    align: "left",
    field: "AcctCode",
    format: (val) => `${val}`,
    sortable: true,
  },
   {
    name: "cDebit",
    required: true,
    label: "Debit",
    align: "right",
    field: "cDebit",
    format: (val) => `${val}`,
    sortable: true,
  },
    {
    name: "cCredit",
    required: true,
    label: "Credit",
    align: "right",
    field: "cCredit",
    format: (val) => `${val}`,
    sortable: true,
  },
];


export const rrfCols = [
  {
    name: "RrfNum",
    required: true,
    label: "RRF #",
    align: "left",
    field: "RrfNum",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "RrfDate",
    required: true,
    label: "RRF Date",
    align: "left",
    field: "RrfDate",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Particular",
    required: true,
    label: "Particulars",
    align: "left",
    field: "Particular",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "RfvNum",
    required: true,
    label: "RFV",
    align: "left",
    field: "RfvNum",
    format: (val) => `${val}`,
    sortable: true,
  },
    {
    name: "RfvDate",
    required: true,
    label: "RFV Date",
    align: "left",
    field: "RfvDate",
    format: (val) => `${val}`,
    sortable: true,
  },
    {
    name: "RfvAmount",
    required: true,
    label: "Amount",
    align: "left",
    field: "RfvAmount",
    format: (val) => `${val}`,
    sortable: true,
  },

];




