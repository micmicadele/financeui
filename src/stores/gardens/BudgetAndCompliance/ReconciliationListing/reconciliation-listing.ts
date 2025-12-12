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

  const saveReconList = async (formData: object) => {
    const response = await api.post(
      'budget-compliance/reconciliation/saveReconc',
      formData
    );
    return response;
  };

  const postReconList = async (reconcData: { [key: string]: any }) => {
    const response = await api.get(
      `budget-compliance/reconciliation/postReconc/${reconcData.br_code}/${reconcData.year}/${reconcData.month}`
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
  const printReconList = async (reconcData: { [key: string]: any }) => {
    const response = await api.get(
      `budget-compliance/reconciliation/printReconc/${reconcData.br_code}/${reconcData.year}/${reconcData.month}`
    );

    return response;
  };

  return {
    getReconciliations,
    extractOrNumber,
    getBranchOr,
    saveReconList,
    postReconList,
    printReconList,
  };
});
export default useReconciliationStore;
