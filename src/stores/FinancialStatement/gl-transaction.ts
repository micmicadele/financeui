import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'gl-transStore';

const useFSStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await api.get(`fs/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };
  const extractGeneralLedgerBalance = async (formData: object) => {
    try {
      const response = await api.post('fs/getChart', formData);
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
      const response = await api.get(`fs/printBal/${brcode}/${dateFrom}`);
      return response;
    } catch (error) {
      console.log(error);
    }
  };
  const viewAnnualLedger = async (formData: object) => {
    try {
      const response = await api.get('fs/viewAnnual', {
        params: { ...formData },
      });
      return response;
    } catch (error) {
      console.log(error);
      return undefined;
    }
  };

  const viewGeneralLedgerTrans = async (formData: object) => {
    try {
      const response = await api.get('fs/printGLTrans', {
        params: { ...formData },
      });

      if (response.request.responseURL) {
        window.open(response.request.responseURL, 'General Ledger Transaction');
      } else {
        console.error('No redirect URL received from API');
      }
    } catch (error) {
      console.error('Error fetching general ledger transactions:', error);
    }
  };

  return {
    extractGeneralLedgerBalance,
    printGeneralLedgerBalance,
    viewGeneralLedgerTrans,
    getBranch,
    viewAnnualLedger,
  };
});
export default useFSStore;
