import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { StatementIncomeForm } from 'src/pages/Gardens/FinancialStatements/Print/constants/interface';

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

  // const printSchedStatementIncome = async (
  //   acctcode: string,
  //   brcode: string,
  //   cutoffdate: string
  // ) => {
  //   try {
  //     const resURL = [];

  //     const response = await api.post(
  //       `/fs/income_statement/print/sched/${brcode}/${cutoffdate}/${acctcode}`
  //     );
  //     const { responseURL: formurl } = response.request;
  //     if (formurl) {
  //       resURL.push({ url: formurl, type: 'non-400' });
  //     }

  //     const xacctcode = parseInt(acctcode.substring(0, 3));

  //     if (xacctcode == 400) {
  //       const form = await api.post(
  //         `/fs/income_statement/printa/${brcode}/${cutoffdate}/${acctcode}`
  //       );
  //       const { responseURL: formurl } = form.request;
  //       if (formurl) {
  //         resURL.push({ url: formurl, type: '400' });
  //       }
  //     }

  //     return { data: resURL };
  //   } catch (e) {
  //     console.log(e);
  //     return { data: [] };
  //   }
  // };

  const printSchedStatementIncome = async (
    acctcode: string,
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const results = [];

      const scheduleResponse = await api.post(
        `/fs/income_statement/print/sched/${brcode}/${cutoffdate}/${acctcode}`,
        {},
        {
          responseType: 'blob',
        }
      );

      results.push({
        data: scheduleResponse.data,
        type: 'non-400',
      });

      const xacctcode = parseInt(acctcode.substring(0, 3));

      if (xacctcode === 400) {
        const intermentResponse = await api.post(
          `/fs/income_statement/printa/${brcode}/${cutoffdate}/${acctcode}`,
          {},
          {
            responseType: 'blob',
          }
        );

        results.push({
          data: intermentResponse.data,
          type: '400',
        });
      }

      return {
        data: results,
      };
    } catch (e) {
      console.error('Print Schedule Error:', e);

      return {
        data: [],
      };
    }
  };

  // const printAllStatementOfIncome = async (
  //   formdata: StatementIncomeForm,
  //   brcode: string,
  //   cutoffdate: string
  // ) => {
  //   const form = {
  //     ...formdata,
  //     brcode: brcode,
  //     cutoffdate: cutoffdate,
  //   };
  //   try {
  //     const response = await api.get('/fs/income_statement/print', {
  //       params: form,
  //     });
  //     return response;
  //   } catch (e) {
  //     console.log(e);
  //   }
  // };

  const printAllStatementOfIncome = async (
    formdata: StatementIncomeForm,
    brcode: string,
    cutoffdate: string
  ) => {
    const form = {
      ...formdata,
      brcode,
      cutoffdate,
    };

    try {
      const response = await api.post('/fs/income_statement/print', form, {
        responseType: 'blob',
      });

      return response;
    } catch (e) {
      console.log(e);
      throw e;
    }
  };

  return {
    printAllStatementOfIncome,
    printSchedStatementIncome,
    extractStatementOfIncome,
  };
});
