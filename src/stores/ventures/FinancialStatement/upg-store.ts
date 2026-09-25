import { defineStore } from 'pinia';
import { VenturesApiURl, venturesApi } from 'src/boot/axios';

const storeName = 'ventures-ugp-store';

const useVenturesUGPStore = defineStore(storeName, () => {
  const getPrintUrl = async (
    brcode: string,
    month: string | number,
    year: string | number,
    emp_id: string | number
  ) => {
    return await venturesApi.get(
      `financial-statement/ventures/ugp/print/${brcode}/${month}/${year}/${emp_id}`,
      {
        responseType: 'blob',
        headers: {
          Accept: 'application/pdf',
        },
      }
    );
  };

  return { getPrintUrl };
});

export default useVenturesUGPStore;
