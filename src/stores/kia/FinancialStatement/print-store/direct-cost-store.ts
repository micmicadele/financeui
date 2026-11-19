import { defineStore } from 'pinia';
import { kiaApi, KiaAPIUrl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

const storeName = 'kia-direct-cost-store';

/** The eight actual/budget/variance columns shared by lines and totals. */
export interface CostAmounts {
  gl_amount: number;
  bg_amount: number;
  variance: number;
  percentage: number;
  gl_amount2: number;
  bg_amount2: number;
  variance2: number;
  percentage2: number;
}

export interface CostLine extends CostAmounts {
  acctcode: string;
  acctname: string;
}

export interface CostSchedule {
  group: string;
  title: string;
  lines: CostLine[];
  totals: CostAmounts;
}

export interface DirectCostData {
  schedules: CostSchedule[];
  grand: CostAmounts;
  unposted: string[];
}

export type DirectCostResult =
  | { posted: false; message: string }
  | { posted: true; data: DirectCostData };

const useKiaDirectCostStore = defineStore(storeName, () => {
  const getChart = async (formData: {
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<DirectCostResult>> => {
    try {
      const response = await kiaApi.post(
        'fs/kia/direct-cost/getChart',
        formData
      );
      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return { ok: true, data: response.data as DirectCostResult };
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message ?? 'An unexpected error occurred.';
      return { ok: false, error: msg };
    }
  };

  const printDirectCost = (
    brcode: string | number,
    cutoffdate: string
  ): Result<{ url: string }> => ({
    ok: true,
    data: {
      url: `${KiaAPIUrl}/fs/kia/direct-cost/print/${brcode}/${cutoffdate}`,
    },
  });

  return { getChart, printDirectCost };
});

export default useKiaDirectCostStore;
