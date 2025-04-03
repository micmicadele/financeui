import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'statement-of-cashflow';

const useCashFlowStore = defineStore(storeName, () => {
  const extractStatementOfCashflow = async (formData: object) => {
    const response = await api.post(
      'financial-statement/statement-of-cashflow',
      formData
    );

    return response;
  };

  const printStatementOfCashflow = async (params: {
    brcode: string;
    date_from: string;
  }) => {
    const response = await api.get(
      `financial-statement/print-cashflow/${params?.brcode}/${params?.date_from}`
    );

    return response;
  };

  const postStatementofCashflow = async (formData: object) => {
    const response = await api.post(
      'financial-statement/post-statement',
      formData
    );

    return response;
  };

  return {
    extractStatementOfCashflow,
    printStatementOfCashflow,
    postStatementofCashflow,
  };
});

export default useCashFlowStore;
