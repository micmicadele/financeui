import { defineStore } from 'pinia';
import { venturesApi, VenturesApiURl } from 'src/boot/axios';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';
const storeName = 'gl-transStore';
import type { GridRow } from 'src/hooks/usePeriodGrid';

const useFSStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await venturesApi.get(
      `financial-statement/ventures/branch/${brcode}/${empid}`
    );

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
      const response = await venturesApi.post(
        'financial-statement/ventures/getChart',
        formData
      );
      if (response.status === 200) {
        return response.data;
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
  const printGeneralLedgerBalance = async (
    brcode: string | number,
    dateFrom: string
  ): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${venturesApi.defaults.baseURL}/financial-statement/ventures/printGlBalance/${brcode}/${dateFrom}`,
    },
  });
  const updateChart = async (
    row: GridRow,
    type: 'debit' | 'credit',
    brcode: string | number
  ): Promise<Result<{ message: string }>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/updateChart',
        {
          row,
          type,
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
  const saveChartDetails = async (
    details: any
  ): Promise<Result<{ message: string }>> => {
    try {
      const response = await venturesApi.post(
        'financial-statement/ventures/addChart',
        details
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
  const viewGeneralLedgerTrans = async (formData: {
    account_code: string;
    date_from: string;
    date_to: string;
    brcode: string | number;
  }): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${VenturesApiURl}/financial-statement/ventures/printGLTrans?${new URLSearchParams(
        formData as unknown as Record<string, string>
      ).toString()}`,
    },
  });
  const viewAnnualLedger = async (formData: {
    brcode: string | number;
    yearFrom: string | number;
  }): Promise<Result<{ url: string }>> => ({
    ok: true,
    data: {
      url: `${VenturesApiURl}/financial-statement/ventures/viewAnnual?${new URLSearchParams(
        formData as unknown as Record<string, string>
      ).toString()}`,
    },
  });
  return {
    extractGeneralLedgerBalance,
    printGeneralLedgerBalance,
    updateChart,
    saveChartDetails,
    getBranch,
    viewGeneralLedgerTrans,
    viewAnnualLedger,
  };
});
export default useFSStore;
