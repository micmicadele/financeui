import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { useNotify } from 'src/hooks/useNotify';

export const useAppliedCommStore = defineStore('applied-comm-store', () => {
  const { pageLoading } = useNotify();

  const extractAppliedComm = async (formData: object) => {
    try {
      pageLoading(true, 'Please wait, fetching data....');

      const { data } = await api.post(
        'reports/applied-commission/extract',
        formData
      );

      pageLoading(false);
      if (data?.length > 0) {
        return data.map((dt: any, index: number) => ({
          ...dt,
          no: index + 1,
          agentname: [dt?.firstname, dt?.middlename, dt?.lastname]
            .filter(Boolean)
            .join(' '),
        }));
      }
    } catch (e) {
      pageLoading(false);
    }

    return [];
  };

  const saveData = async (formData: object) => {
    return await api.post('reports/applied-commission/save', formData);
  };

  return { extractAppliedComm, saveData };
});
