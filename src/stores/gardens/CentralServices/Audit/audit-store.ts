import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { useConvertXLSX } from 'src/hooks/useCsv';
import { useNotify } from 'src/hooks/useNotify';

export const useAuditStore = defineStore('audit-store', () => {
  const { pageLoading, success, warning } = useNotify();

  const extractLots = async (brcode: string) => {
    try {
      pageLoading(true, 'Please wait, fetching data from branch....');
      const { data } = await api.get(`audit/lot-status/${brcode}`);
      const { message, status } = data;
      pageLoading(false);

      if (status === 401) return warning(message);
      await useConvertXLSX(data.lots, 'lot-status');
      return success(message);
    } catch (e) {
      console.log(e);
      return pageLoading(false);
    }
  };

  const extractAccounts = async (brcode: string, duedate: string) => {
    try {
      pageLoading(true);
      const { data } = await api.get(`audit/account-profile/${brcode}/${duedate}`);
      const { message, status } = data;
      pageLoading(false);

      if (status === 401) return warning(message);
      await useConvertXLSX(data.accounts, 'account-profile');
      return success(message);
    } catch (e) {
      console.log(e);
      return pageLoading(false);
    }
  };

  return { extractLots, extractAccounts };
});
