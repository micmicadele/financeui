import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'working-paper-store';

const useWorkingPaperStore = defineStore(storeName, () => {
  const getAdvances = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `accounts-receivable/advances-to-oe/printing-forms/working-paper/${formData.branch_code}/${formData.acctcode}/${formData.year}/${formData.date}`
    );

    return response;
  };

  return {
    getAdvances,
  };
});
export default useWorkingPaperStore;
