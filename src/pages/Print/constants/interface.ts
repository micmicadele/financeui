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
