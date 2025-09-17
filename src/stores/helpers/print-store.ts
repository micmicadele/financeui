import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { useNotify } from 'src/hooks/useNotify';

export const usePrintStore = defineStore('print-store', () => {
  const { pageLoading } = useNotify();

  const print = async (formdata: { [key: string]: any }, type = '') => {
    try {
      pageLoading(true);
      formdata.type = type ?? formdata.type;
      const { data } = await api.post('print', formdata, {
        responseType: 'blob',
        headers: {
          Accept: 'application/pdf',
        },
      });

      printNewWindow(data);
      return pageLoading(false);
    } catch (e) {
      console.log(e);
      return pageLoading(false);
    }
  };

  const printNewWindow = async (data: any) => {
    const blob = new Blob([data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank', 'width=1250,height=500,top=100,left=150');
  };

  return { print };
});
