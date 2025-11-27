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

  return {
    getReconciliations,
  };
});
export default useReconciliationStore;
