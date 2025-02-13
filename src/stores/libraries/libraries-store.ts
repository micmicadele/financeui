import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'library-store';

export const useLibraryStore = defineStore(storeName, () => {
  const fetchAll = async (type: string) => {
    const response = await api.get(`utilities/libraries/all-${type}`);
    return response;
  };

  const findData = async (id: string | number, type: string) => {
    const response = await api.get(`utilities/libraries/find-${type}/${id}`);
    return response;
  };

  return { fetchAll, findData };
});
