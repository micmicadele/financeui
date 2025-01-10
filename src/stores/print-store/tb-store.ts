import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import {
  TrialBalance,
  TrialBalanceTable,
  TrialBalanceForm,
} from 'src/pages/Print/constants/interface';

const storeName = ' tb-store';

export const useTBStore = defineStore(storeName, () => {
  const extractTrialBalance = async (formdata: TrialBalance) => {
    const response = await api.post('fs/tb/egmpc/extract/1', formdata);
    let list = [];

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
        const vrb_debit = obj.vrb_debit ?? 0;
        const vrb_credit = obj.vrb_credit ?? 0;
        let end_debit = 0;
        let end_credit = 0;

        const total_debit =
          coa_debit + dv_debit + crj_debit + jv_debit + sj_debit + vrb_debit;
        const total_credit =
          coa_credit +
          dv_credit +
          crj_credit +
          jv_credit +
          sj_credit +
          vrb_credit;

        const result = parseFloat((total_credit - total_debit).toFixed(2));

        if (result > 0) {
          end_credit = Math.abs(result);
        } else if (result < 0) {
          end_debit = Math.abs(result);
        }

        return {
          acctcode: obj.acctcode ?? '',
          acctname: obj.acctname ?? '',
          coa_debit: coa_debit.toFixed(2),
          coa_credit: coa_credit.toFixed(2),
          dv_debit: dv_debit.toFixed(2),
          dv_credit: dv_credit.toFixed(2),
          crj_debit: crj_debit.toFixed(2),
          crj_credit: crj_credit.toFixed(2),
          jv_debit: jv_debit.toFixed(2),
          jv_credit: jv_credit.toFixed(2),
          sj_debit: sj_debit.toFixed(2),
          sj_credit: sj_credit.toFixed(2),
          vrb_debit: vrb_debit.toFixed(2),
          vrb_credit: vrb_credit.toFixed(2),
          end_debit: end_debit.toFixed(2),
          end_credit: end_credit.toFixed(2),
        };
      });
    }

    return list;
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
