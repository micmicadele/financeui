import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'kia-gl-transStore';

const useFSStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await api.get(`fs/kia/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };
  const extractGeneralLedgerBalance = async (formData: object) => {
    try {
      const response = await api.post('fs/kia/getChart', formData);
      // if (response.status === 200) {
      //   return response.data;
      // }
      return response;
    } catch (error) {
      console.log(error);
    }
  };
  const printGeneralLedgerBalance = async (
    brcode: string | number,
    dateFrom: string
  ) => {
    try {
      const response = await api.get(`fs/kia/printBal/${brcode}/${dateFrom}`);
      return response;
    } catch (error) {
      console.log(error);
    }
  };
  const viewAnnualLedger = async (formData: object) => {
    try {
      const response = await api.get('fs/kia/viewAnnual', {
        params: { ...formData },
        responseType: 'blob',
      });
      return response;
    } catch (error) {
      console.log(error);
      return undefined;
    }
  };

  const viewGeneralLedgerTrans = async (formData: object) => {
    try {
      const response = await api.get('fs/kia/printGLTrans', {
        params: { ...formData },
      });

      return response;
    } catch (error) {
      console.error('Error fetching general ledger transactions:', error);
    }
  };

  const updateChart = async (row: object, type: any, brcode: any) => {
    try {
      console.log(` BrCode: ${brcode} `);
      console.log(` row: ${row} `);

      const response = await api.post('fs/kia/updateChart', {
        row,
        type,
        brcode,
      });
      return response;
    } catch (error) {
      console.error('Error updating chart details:', error);
    }
  };
  const saveChartDetails = async (details: any) =>
    await api.post('fs/kia/addChart', details);

  return {
    extractGeneralLedgerBalance,
    printGeneralLedgerBalance,
    viewGeneralLedgerTrans,
    getBranch,
    viewAnnualLedger,
    updateChart,
    saveChartDetails,
  };
});
export default useFSStore;
