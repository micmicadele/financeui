import { defineStore } from 'pinia';
import { kiaApi, KiaAPIUrl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
import type { GridRow } from 'src/hooks/usePeriodGrid';

const storeName = 'kia-gl-transStore';

const useFSStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await kiaApi.get(`fs/kia/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };

  const extractGeneralLedgerBalance = async (formData: {
    userId: string | number;
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<{ message: string; rows: GridRow[] }>> => {
    try {
      const response = await kiaApi.post('fs/kia/getChart', formData);
      if (response.data.success === false) {
        return { ok: false, error: response.data.message };
      }
      return {
        ok: true,
        data: {
          message: response.data.message,
          rows: response.data.data ?? [],
        },
      };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message ?? 'An unexpected error occurred.',
      };
    }
  };

  const postGeneralLedger = async (formData: {
    userId: string | number;
    brcode: string | number;
    cutoffdate: string;
  }): Promise<Result<{ message: string }>> => {
    try {
      const response = await kiaApi.post('fs/kia/post', formData);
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

  const printGeneralLedgerBalance = async (
    brcode: string | number,
    dateFrom: string
  ): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: { url: `${KiaAPIUrl}/fs/kia/printBal/${brcode}/${dateFrom}` },
  });

  // Same reasoning as printGeneralLedgerBalance — build the query string ourselves
  // instead of round-tripping through axios (as a discarded blob) first.
  const viewAnnualLedger = async (formData: {
    brcode: string | number;
    yearFrom: string | number;
  }): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${KiaAPIUrl}/fs/kia/viewAnnual?${new URLSearchParams(
        formData as unknown as Record<string, string>
      ).toString()}`,
    },
  });

  const viewGeneralLedgerTrans = async (formData: {
    account_code: string;
    date_from: string;
    date_to: string;
    brcode: string | number;
  }): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${KiaAPIUrl}/fs/kia/printGLTrans?${new URLSearchParams(
        formData as unknown as Record<string, string>
      ).toString()}`,
    },
  });

  const updateChart = async (
    row: GridRow,
    type: 'debit' | 'credit',
    brcode: string | number
  ): Promise<Result<{ message: string }>> => {
    try {
      const response = await kiaApi.post('fs/kia/updateChart', {
        row,
        type,
        brcode,
      });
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

  const saveChartDetails = async (
    details: any
  ): Promise<Result<{ message: string }>> => {
    try {
      const response = await kiaApi.post('fs/kia/addChart', details);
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

  const getKiaCoa = async (
    brcode: string | number
  ): Promise<Result<{ rows: any[]; message: string }>> => {
    try {
      const response = await kiaApi.get(`fs/kia/getKiaCoa/${brcode}`);
      return {
        ok: true,
        data: { rows: response.data, message: response.data.message },
      };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message ?? 'An unexpected error occurred.',
      };
    }
  };

  return {
    extractGeneralLedgerBalance,
    postGeneralLedger,
    printGeneralLedgerBalance,
    viewGeneralLedgerTrans,
    getBranch,
    viewAnnualLedger,
    updateChart,
    saveChartDetails,
    getKiaCoa,
  };
});
export default useFSStore;
