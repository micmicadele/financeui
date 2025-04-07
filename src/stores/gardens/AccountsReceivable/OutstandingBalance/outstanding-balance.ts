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
    const response = await api.get(
      `accounts-receivable/advances-to-oe/printing-forms/outstanding-balance-detailed/${formData.empid}/${formData.tin}/${formData.branch_code}/${formData.acctcode}/${formData.cutoff}`
    );

    const { responseURL } = response?.request;

    window.open(
      responseURL,
      'Printing of Advances Detail',
      `Advances (detailed) - ${formData.brcode}/${formData.acctcode}`
    );
  };

  const getAdvancesReport = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `accounts-receivable/advances-to-oe/printing-forms/outstanding-balance/${formData.branch_code}/${formData.acctcode}/${formData.year}/${formData.date}`
    );

    const { responseURL } = response?.request;

    window.open(
      responseURL,
      'Printing of Advances',
      `Advances - ${formData.brcode}/${formData.acctcode}`
    );
  };

  return {
    getOutstandingBalance,
    getAdvancesReport,
    getAdvancesDetailedReport,
  };
});
export default useOutstandingBalanceStore;
