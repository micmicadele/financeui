import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'kia-budgetStore';

const useBudgetStore = defineStore(storeName, () => {
  const extractBudget = async (formData: object) => {
    try {
      const response = await api.post('fs/kia/budget/getChart', formData);
      return response;
    } catch (error) {
      console.log(error);
    }
  };

  const updateBudget = async (row: object, brcode: string | number) => {
    try {
      const response = await api.post('fs/kia/budget/updateChart', {
        row,
        brcode,
      });
      return response;
    } catch (error) {
      console.error('Error updating budget details:', error);
    }
  };

  const printBudget = async (brcode: string | number, dateFrom: string) => {
    try {
      const response = await api.get(`fs/kia/budget/print/${brcode}/${dateFrom}`);
      return response;
    } catch (error) {
      console.log(error);
    }
  };

  return {
    extractBudget,
    updateBudget,
    printBudget,
  };
});

export default useBudgetStore;
