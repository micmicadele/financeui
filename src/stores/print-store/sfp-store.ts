// /financial_position/extract/

import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { FinancialPositionForm } from 'src/pages/Print/constants/interface';

const storeName = 'sfp-store';

export const useSFPStore = defineStore(storeName, () => {
  const extractStatementOfFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/financial_position/extract/${brcode}/${cutoffdate}`
      );

      await printAssetFinancialPosition(brcode, cutoffdate);
      await printLialibitiesFinancialPosition(brcode, cutoffdate);

      return response.data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  const printAssetFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/financial_position/asset/${brcode}/${cutoffdate}`
      );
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

  const printLialibitiesFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    const choice = '1';
    let print_name = '';
    let pdf_name = '';

    try {
      switch (choice) {
        case '1':
          pdf_name = `BALANCE_SHEET_LE1_${cutoffdate}`;
          print_name = 'balsheet_liabities_print1';
          break;
        // case '2':
        //   pdf_name = `BALANCE_SHEET_LE1_${cutoffdate}`;
        //   print_name = 'balsheet_liabities_print1';
        //   break;
        // case '3':
        //   pdf_name = `BALANCE_SHEET_LE1_${cutoffdate}`;
        //   print_name = 'balsheet_liabities_print1';
        //   break;
      }

      const response = await api.get(
        `/financial-position/liabilities/${print_name}/${brcode}/${cutoffdate}`
      );
      const { responseURL: formurl } = response.request;

      window.open(formurl, pdf_name, 'status=1,toolbar=1,menubar=1');
    } catch (e) {
      console.log(e);
    }
  };

  const modifyRecord = async (formdata: FinancialPositionForm) => {
    try {
      const response = await api.post(
        '/fs/financial_position/modify/',
        formdata
      );
      return response.data;
    } catch (e) {
      console.log(e);
      return [];
    }
  };

  return { extractStatementOfFinancialPosition, modifyRecord };
});
