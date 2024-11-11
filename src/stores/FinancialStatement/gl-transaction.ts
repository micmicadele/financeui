import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'gl-transStore';

const useFSStore = defineStore(storeName, () => {
  const getBranch = async (brcode: number | string, empid: number | string) => {
    const response = await api.get(`crm/branch/${brcode}/${empid}`);

    if (response.status === 200) {
      return response.data;
    }
    return [];
  };
  const printGeneralLedger = async (
    brcode: string | number,
    dateFrom: string,
    dateTo: string
  ) => {
    // console.log(`${brcode},${dateFrom}, ${dateTo}`);

    const response = await api.get(
      `fs/printGL/${brcode}/${dateFrom}/${dateTo}`
    );
    return response;
  };

  return {
    printGeneralLedger,
    getBranch,
  };
});
export default useFSStore;
