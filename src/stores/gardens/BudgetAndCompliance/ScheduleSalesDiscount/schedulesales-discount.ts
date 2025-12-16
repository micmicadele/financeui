import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
const storeName = 'schedulesales-discount-store';

const useScheduleSalesStore = defineStore(storeName, () => {
  const getSalesDiscountSC = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      'budget-compliance/schedule-sales/extractSC',
      formData
    );

    return response;
  };

  const printSalesDiscountSC = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      'budget-compliance/schedule-sales/printSC',
      formData,
      {
        responseType: 'blob',
        headers: {
          Accept: 'application/pdf',
        },
      }
    );
    return response;
    // const response = await api.get(
    //   `api/profile/contract/${AccountNumber}/${approvers[0]}/${approvers[1]}`
    // );
    // return response;
  };

  return {
    getSalesDiscountSC,
    printSalesDiscountSC,
  };
});
export default useScheduleSalesStore;
