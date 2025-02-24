export interface Schedule {
  acctcode: string;
  acctname: string;
  bg_amount: number;
  gl_amount: number;
  variance: number;
  percentage: number;
  bg_amount2: number;
  gl_amount2: number;
  variance2: number;
  percentage2: number;
  gl_amount3: number;
  gl_amount4: number;
  sched: string;
}

export interface FinancialPosition {
  acctcode: string;
  acctname: string;
  sched: string;
}

export interface StatementIncomeForm {
  disarrayA: Schedule;
  disarrayB: Schedule;
  disarrayC: Schedule;
  disarrayD: Schedule;
  disarrayE: Schedule;
}

export interface FinancialPositionForm {
  brcode: string;
  dateFrom: string;
  dvno: string;
  choice: string | number;
}

export interface TrialBalance {
  datefrom: string;
  dateto: string;
  brcode: string;
  eoy: string;
}

export interface TrialBalanceForm {
  datefrom: string;
  dateto: string;
  brcode: string;
  eoy: string;
  trans: number;
}

export interface TrialBalanceTable {
  acctname: string;
  acctcode: string;
  coa_debit: number;
  coa_credit: number;
  crj_debit: number;
  crj_credit: number;
  dv_debit: number;
  dv_credit: number;
  jv_debit: number;
  jv_credit: number;
  sj_debit: number;
  sj_credit: number;
  crb_debit: number;
  crb_credit: number;
  end_debit: number;
  end_credit: number;
}
