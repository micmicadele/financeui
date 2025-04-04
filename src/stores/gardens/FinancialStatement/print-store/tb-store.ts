import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import {
  TrialBalance,
  TrialBalanceTable,
  TrialBalanceForm,
} from 'src/pages/Gardens/FinancialStatements/Print/constants/interface';
import { convertToPHP } from 'src/hooks/useCurrency';

const storeName = ' tb-store';

export const useTBStore = defineStore(storeName, () => {
  const extractTrialBalance = async (formdata: TrialBalance) => {
    const response = await api.post('fs/tb/egmpc/extract/1', formdata);
    let list = [];
    let tcoa_debit = 0;
    let tcoa_credit = 0;
    let tdv_debit = 0;
    let tdv_credit = 0;
    let tcrj_debit = 0;
    let tcrj_credit = 0;
    let tjv_debit = 0;
    let tjv_credit = 0;
    let tsj_debit = 0;
    let tsj_credit = 0;
    let tcrb_debit = 0;
    let tcrb_credit = 0;
    let tend_debit = 0;
    let tend_credit = 0;

    const { data } = response;
    if (data.length > 0) {
      list = data.map((obj: TrialBalanceTable) => {
        const coa_debit = obj.coa_debit ?? 0;
        const coa_credit = obj.coa_credit ?? 0;
        const dv_debit = obj.dv_debit ?? 0;
        const dv_credit = obj.dv_credit ?? 0;
        const crj_debit = obj.crj_debit ?? 0;
        const crj_credit = obj.crj_credit ?? 0;
        const jv_debit = obj.jv_debit ?? 0;
        const jv_credit = obj.jv_credit ?? 0;
        const sj_debit = obj.sj_debit ?? 0;
        const sj_credit = obj.sj_credit ?? 0;
        const crb_debit = obj.crb_debit ?? 0;
        const crb_credit = obj.crb_credit ?? 0;
        let end_debit = 0;
        let end_credit = 0;

        tcoa_debit += obj.coa_debit ?? 0;
        tcoa_credit += obj.coa_credit ?? 0;
        tdv_debit += obj.dv_debit ?? 0;
        tdv_credit += obj.dv_credit ?? 0;
        tcrj_debit += obj.crj_debit ?? 0;
        tcrj_credit += obj.crj_credit ?? 0;
        tjv_debit += obj.jv_debit ?? 0;
        tjv_credit += obj.jv_credit ?? 0;
        tsj_debit += obj.sj_debit ?? 0;
        tsj_credit += obj.sj_credit ?? 0;
        tcrb_debit += obj.crb_debit ?? 0;
        tcrb_credit += obj.crb_credit ?? 0;

        const total_debit =
          coa_debit + dv_debit + crj_debit + jv_debit + sj_debit + crb_debit;
        const total_credit =
          coa_credit +
          dv_credit +
          crj_credit +
          jv_credit +
          sj_credit +
          crb_credit;

        const result = parseFloat((total_credit - total_debit).toFixed(2));

        if (result > 0) {
          end_credit = Math.abs(result);
        } else if (result < 0) {
          end_debit = Math.abs(result);
        }

        tend_debit += end_debit;
        tend_credit += end_credit;

        return {
          acctcode: obj.acctcode ?? '',
          acctname: obj.acctname ?? '',
          coa_debit: convertToPHP(coa_debit),
          coa_credit: convertToPHP(coa_credit),
          dv_debit: convertToPHP(dv_debit),
          dv_credit: convertToPHP(dv_credit),
          crj_debit: convertToPHP(crj_debit),
          crj_credit: convertToPHP(crj_credit),
          jv_debit: convertToPHP(jv_debit),
          jv_credit: convertToPHP(jv_credit),
          sj_debit: convertToPHP(sj_debit),
          sj_credit: convertToPHP(sj_credit),
          crb_debit: convertToPHP(crb_debit),
          crb_credit: convertToPHP(crb_credit),
          end_debit: convertToPHP(end_debit),
          end_credit: convertToPHP(end_credit),
        };
      });
    }

    const total = {
      tcoa_credit: convertToPHP(tcoa_credit),
      tcoa_debit: convertToPHP(tcoa_debit),
      tdv_debit: convertToPHP(tdv_debit),
      tdv_credit: convertToPHP(tdv_credit),
      tcrj_debit: convertToPHP(tcrj_debit),
      tcrj_credit: convertToPHP(tcrj_credit),
      tjv_debit: convertToPHP(tjv_debit),
      tjv_credit: convertToPHP(tjv_credit),
      tsj_debit: convertToPHP(tsj_debit),
      tsj_credit: convertToPHP(tsj_credit),
      tcrb_debit: convertToPHP(tcrb_debit),
      tcrb_credit: convertToPHP(tcrb_credit),
      tend_debit: convertToPHP(tend_debit),
      tend_credit: convertToPHP(tend_credit),
    };

    return { list: list, total: total };
  };

  const printTrialBalance = async (formdata: TrialBalance) => {
    return await api.get('fs/tb/print', {
      params: formdata,
    });
  };

  const postTrialBalance = async (formdata: TrialBalanceForm) => {
    return await api.post('fs/tb/post', formdata);
  };

  return { extractTrialBalance, printTrialBalance, postTrialBalance };
});
