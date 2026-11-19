import { defineStore } from 'pinia';
import { KiaAPIUrl } from 'src/boot/axios';

const storeName = 'kia-ugp-store';

const useKiaUGPStore = defineStore(storeName, () => {
  const getPrintUrl = (
    brcode: string,
    month: string | number,
    year: string | number
  ): string => `${KiaAPIUrl}/fs/kia/ugp/print/${brcode}/${month}/${year}`;

  return { getPrintUrl };
});

export default useKiaUGPStore;
