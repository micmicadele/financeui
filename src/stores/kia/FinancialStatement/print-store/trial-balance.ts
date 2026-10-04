import { defineStore } from 'pinia';
import { kiaApi, KiaAPIUrl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

const storeName = 'kia-trial-balance-store';

export interface TrialBalanceRow {
  acctcode: string;
  acctname: string;
  bucket: number | null;
  beg_debit: number;
  beg_credit: number;
  crj_debit: number;   // Cash Receipts / Sales Journal (CRJ + SJ)
  crj_credit: number;
  crb_debit: number;   // Voucher / Check Register Book (CRB + VRB)
  crb_credit: number;
  jv_debit: number;    // Journal Voucher (JV)
  jv_credit: number;
  end_debit: number;
  end_credit: number;
}

export interface TrialBalanceTotals {
  beg_debit: number;
  beg_credit: number;
  crj_debit: number;
  crj_credit: number;
  crb_debit: number;
  crb_credit: number;
  jv_debit: number;
  jv_credit: number;
  end_debit: number;
  end_credit: number;
}

export interface TrialBalanceData {
  rows: TrialBalanceRow[];
  totals: TrialBalanceTotals;
  balanced: boolean;
}

export type TrialBalanceResult =
  | { posted: false; message: string }
  | { posted: true; data: TrialBalanceData };

const useTrialBalanceStore = defineStore(storeName, () => {
  const getChart = async (formData: {
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<TrialBalanceResult>> => {
    try {
      const response = await kiaApi.post(
        'fs/kia/trial-balance/getChart',
        formData
      );
      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return { ok: true, data: response.data as TrialBalanceResult };
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'An unexpected error occurred.';
      return { ok: false, error: msg };
    }
  };

  const printTrialBalance = (
    brcode: string | number,
    cutoffdate: string
  ): Result<{ url: string }> => ({
    ok: true,
    data: {
      url: `${KiaAPIUrl}/fs/kia/trial-balance/print/${brcode}/${cutoffdate}`,
    },
  });

  return { getChart, printTrialBalance };
});

export default useTrialBalanceStore;
