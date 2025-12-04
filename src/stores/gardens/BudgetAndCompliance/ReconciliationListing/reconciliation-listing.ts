import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
const storeName = 'reconciliation-listing-store';

const useReconciliationStore = defineStore(storeName, () => {
  const getReconciliations = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `budget-compliance/reconciliation/extractReconc/${formData.branch_code}/${formData.year}/${formData.month}/${formData.exemptSale}`
    );

    return response;
  };

  const finalizeReconList = async (formData: object) => {
    const response = await api.post(
      'budget-compliance/reconciliation/finalizeReconc',
      formData
    );
    return response;
  };
  const getBranchOr = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `budget-compliance/reconciliation/brOr/${formData.branch_code}/${formData.year}/${formData.month}`
    );
    return response;
  };

  const extractOrNumber = async (formData: { [key: string]: any }) => {
    const response = await api.post(
      'budget-compliance/reconciliation/extractOr',
      formData
    );
    return response;
  };

  return {
    getReconciliations,
    extractOrNumber,
    getBranchOr,
    finalizeReconList,
  };
});
export default useReconciliationStore;
