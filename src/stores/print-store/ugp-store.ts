import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'ugp-store';

const useUGPStore = defineStore(storeName, () => {
  const extract = async (
    brcode: string,
    month: string | number,
    year: string | number
  ) => {
    const response = await api.get(`fs/extractugp/${brcode}/${month}/${year}`);
    console.log(response);
    return response;
  };

  return { extract };
});
export default useUGPStore;
