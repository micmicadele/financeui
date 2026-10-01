import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { useNotify } from 'src/hooks/useNotify';

export const useGPRStore = defineStore('gpr-store', () => {
  const { pageLoading, success, warning } = useNotify();

  const extractGPRDetails = async (formData: object) => {
    try {
      pageLoading(true, 'Please wait, fetching data....');

      const { data } = await api.post(
        'utilities/libraries/gpr-dev-cost/all',
        formData
      );
      pageLoading(false);
      if (data?.length > 0) {
        return data.map((gpr: object, index: number) => ({
          no: index + 1,
          ...gpr,
        }));
      }
    } catch (e) {
      pageLoading(false);
    }

    return [];
  };

  const extractAreaData = async (formData: object) => {
    try {
      pageLoading(true, 'Please wait, fetching data....');

      const { data } = await api.post(
        'utilities/libraries/gpr-dev-cost/fetch-areas',
        formData
      );
      pageLoading(false);
      if (data?.length > 0) {
        return data.map((area: object, index: number) => ({
          no: index + 1,
          ...area,
        }));
      }
    } catch (e) {
      pageLoading(false);
    }

    return [];
  };

  const removeEntry = async (formData: object) => {
    const response = await api.post(
      'utilities/libraries/gpr-dev-cost/remove',
      formData
    );

    return response;
  };

  const saveEntry = async (formData: object) => {
    const response = await api.post(
      'utilities/libraries/gpr-dev-cost/save',
      formData
    );

    return response;
  };
  return { extractGPRDetails, extractAreaData, removeEntry, saveEntry };
});
