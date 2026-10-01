import { defineStore } from 'pinia';
import { venturesApi, VenturesApiURl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

const storeName = 'ventures-statement-income-store';

export type IncomeSection = 'income' | 'expense';

export interface IncomeStatementRow {
  acctcode: string;
  acctname: string;
  bucket: number;
  section: IncomeSection;
  gl_amount: number;
  bg_amount: number;
  variance: number;
  percentage: number;
  gl_amount2: number;
  bg_amount2: number;
  variance2: number;
  percentage2: number;
}

export interface IncomeStatementAmounts {
  gl_amount: number;
  bg_amount: number;
  gl_amount2: number;
  bg_amount2: number;
}

export interface IncomeStatementTotals {
  income: IncomeStatementAmounts;
  expense: IncomeStatementAmounts;
  net_income: IncomeStatementAmounts;
}

export interface IncomeStatementData {
  rows: IncomeStatementRow[];
  totals: IncomeStatementTotals;
  unposted: string[];
}

export type IncomeStatementResult =
  | {
      posted: false;
      message: string;
    }
  | ({
      posted: true;
    } & IncomeStatementData);

const useVenturesSOIStore = defineStore(storeName, () => {
  const getChart = async (formData: {
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<IncomeStatementResult>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/income-statement/getChart',
        formData
      );
      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return { ok: true, data: response.data as IncomeStatementResult };
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'An unexpected error occurred.';
      return { ok: false, error: msg };
    }
  };

  const printStatementOfIncome = (
    brcode: string | number,
    cutoffdate: string
  ): Result<{ url: string }> => ({
    ok: true,
    data: {
      url: `${VenturesApiURl}/financial-statement/ventures/income-statement/print/${brcode}/${cutoffdate}`,
    },
  });

  return { getChart, printStatementOfIncome };
});

export default useVenturesSOIStore;
