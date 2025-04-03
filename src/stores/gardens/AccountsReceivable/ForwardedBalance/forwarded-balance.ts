import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'forwarded-balance-store';

const useForwardedBalanceStore = defineStore(storeName, () => {
  const getAdvancesLedgerNames = async () => {
    const response = await api.get(
      'accounts-receivable/advances-to-oe/advances-ledger-names'
    );

    if (response.status === 200) {
      const { data } = response;

      const result = data.map((dt: Array<object>, index: number) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  return { getAdvancesLedgerNames };
});
export default useForwardedBalanceStore;
