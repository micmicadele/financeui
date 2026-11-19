import { defineStore } from 'pinia';
import { venturesApi, VenturesApiURl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

const storeName = 'ventures-financial-position-store';

export type PositionSection = 'asset' | 'liability' | 'equity';

export interface PositionRow {
  acctcode: string;
  acctname: string;
  parent_code: string;
  parent_name: string;
  section: PositionSection;
  bucket: number;
  amount: number;
  opening_amount: number;
}

export interface PositionAmounts {
  amount: number;
  opening_amount: number;
}

export interface PositionTotals {
  assets: PositionAmounts;
  liabilities: PositionAmounts;
  equity: PositionAmounts;
  net_income: PositionAmounts;
  liabilities_and_equity: PositionAmounts;
}

export interface PositionData {
  rows: PositionRow[];
  totals: PositionTotals;
  balanced: boolean;
  opening_balanced: boolean;
}

export type PositionResult =
  | { posted: false; message: string }
  | ({ posted: true } & PositionData);

const useVenturesSFPStore = defineStore(storeName, () => {
  const getChart = async (formData: {
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<PositionResult>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/financial-position/getChart',
        formData
      );

      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return { ok: true, data: response.data as PositionResult };
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'An unexpected error occurred.';
      return { ok: false, error: msg };
    }
  };

  const printStatementOfFinancialPosition = (
    brcode: string | number,
    cutoffdate: string
  ): Result<{ url: string }> => ({
    ok: true,
    data: {
      url: `${VenturesApiURl}/financial-statement/ventures/financial-position/print/${brcode}/${cutoffdate}`,
    },
  });

  return { getChart, printStatementOfFinancialPosition };
});

export default useVenturesSFPStore;
