import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'outstanding-balance-store';

const useOutstandingBalanceStore = defineStore(storeName, () => {
  const getOutstandingBalance = async (formData: object) => {
    const response = await api.post(
      'accounts-receivable/advances-to-oe/outstanding-advances',
      formData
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

  const getAdvancesDetailedReport = async (formData: {
    [key: string]: any;
  }) => {
    window.open(
      `http://127.0.0.1:8000/printing-forms/accounts-receivable/advances-to-oe/outstanding-balance-detailed/${formData.empid}/${formData.tin}/${formData.brcode}/${formData.acctcode}/${formData.cutoff}`,
      'Printing of Advances Detail',
      'w1'
    );
  };

  const getAdvancesReport = async (formData: { [key: string]: any }) => {
    window.open(
      `http://127.0.0.1:8000/printing-forms/accounts-receivable/advances-to-oe/outstanding-balance/${formData.brcode}/${formData.acctcode}/${formData.year}/${formData.date}`,
      'Printing of Advances Detail',
      'w1'
    );
  };

  return {
    getOutstandingBalance,
    getAdvancesReport,
    getAdvancesDetailedReport,
  };
});
export default useOutstandingBalanceStore;
