// /financial_position/extract/

import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { FinancialPositionForm } from 'src/pages/Gardens/FinancialStatements/Print/constants/interface';

const storeName = 'sfp-store';

export const useSFPStore = defineStore(storeName, () => {
  // UI-4: this used to also trigger printAssetFinancialPosition (opening a PDF
  // popup) as a side effect of fetching data. Decoupled so this method only
  // fetches — the page decides when/whether to open the popup (only after a
  // successful fetch that actually returned rows).
  const extractStatementOfFinancialPosition = async (
    brcode: string,
    cutoffdate: string
  ) => {
    try {
      const response = await api.get(
        `/fs/financial_position/extract/${brcode}/${cutoffdate}`
      );

      return response.data;
    } catch (e) {
      console.log(e);
      // UI-1: previously returned `[]`, which has no `message`/`list` shape.
      // The caller destructures `{ message, list }` from this result, so an
      // array response left `list` as `undefined` and crashed on
      // `list.length`. Return the same shape the API uses instead.
      return { message: 'Failed to load financial position data.', list: [] };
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
          `financial_position_asset_${brcode}_${cutoffdate}`,
          'width=1250,height=500,top=100,left=150'
        );
      }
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

  const printLialibitiesFinancialPosition = async (url: string) => {
    const response = await api.get(url);
    return response;
  };

  const printBalSheetScheduled = async (url: string) => {
    const response = await api.get(url);
    return response;
  };

  return {
    extractStatementOfFinancialPosition,
    printAssetFinancialPosition,
    printLialibitiesFinancialPosition,
    printBalSheetScheduled,
    modifyRecord,
  };
});
