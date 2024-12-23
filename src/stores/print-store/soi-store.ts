import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { StatementIncomeForm } from 'src/pages/Print/constants/interface';

const storeName = 'soi-store';

export const useSOIStore = defineStore(storeName, () => {
  const extractStatementOfIncome = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/income_statement/${brcode}/${cutoffdate}`
      );
      return response.data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const printSchedStatementIncome = async (
    acctcode: string,
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/income_statement/print/sched/${brcode}/${cutoffdate}/${acctcode}`
      );
      const { responseURL: formurl } = response.request;
      if (formurl) {
        window.open(
          formurl,
          '_blank',
          'width=1250,height=500,top=100,left=150'
        );
      }

      const xacctcode = parseInt(acctcode.substring(0, 3));

      console.log(xacctcode);

      if (xacctcode == 400) {
        const form = await api.get(
          `/fs/income_statement/printa/${brcode}/${cutoffdate}/${acctcode}`
        );
        const { responseURL: formurl } = form.request;
        if (formurl) {
          window.open(
            formurl,
            '_blank',
            'width=1250,height=500,top=100,left=150'
          );
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  const printAllStatementOfIncome = async (
    formdata: StatementIncomeForm,
    brcode: string,
    cutoffdate: string
  ) => {
    const form = {
      ...formdata,
      brcode: brcode,
      cutoffdate: cutoffdate,
    };
    try {
      const response = await api.get('/fs/income_statement/print', {
        params: form,
      });
      const { responseURL: formurl } = response.request;
      if (formurl) {
        window.open(
          formurl,
          '_blank',
          'width=1250,height=500,top=100,left=150'
        );
      }
    } catch (e) {
      console.log(e);
    }
  };

  return {
    printAllStatementOfIncome,
    printSchedStatementIncome,
    extractStatementOfIncome,
  };
});
