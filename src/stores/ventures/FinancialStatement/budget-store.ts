import { defineStore } from 'pinia';
import { venturesApi, VenturesApiURl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import type { GridRow } from 'src/hooks/usePeriodGrid';

const storeName = 'kia-budgetStore';

const useBudgetStore = defineStore(storeName, () => {
  const extractBudget = async (formData: {
    userId: string | number;
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<{ message: string; rows: GridRow[] }>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/budget/getChart',
        formData
      );

      if (response.data.ok === false) {
        return {
          ok: false,
          error: response.data.message,
        };
      }

      return {
        ok: true,
        data: {
          message: response.data.data.message,
          rows: response.data.data.rows ?? [],
        },
      };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message ?? 'An unexpected error occurred.',
      };
    }
  };

  const updateBudget = async (
    row: GridRow,
    brcode: string | number
  ): Promise<Result<{ message: string }>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/budget/updateChart',
        {
          row,
          brcode,
        }
      );
      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return { ok: true, data: { message: response.data.message } };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message ?? 'An unexpected error occurred.',
      };
    }
  };

  const printBudget = async (
    brcode: string | number,
    dateFrom: string
  ): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${VenturesApiURl}/financial-statement/ventures/budget/print/${brcode}/${dateFrom}`,
    },
  });

  return {
    extractBudget,
    updateBudget,
    printBudget,
  };
});

export default useBudgetStore;
