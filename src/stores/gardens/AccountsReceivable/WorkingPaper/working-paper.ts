import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';

const storeName = 'working-paper-store';

const useWorkingPaperStore = defineStore(storeName, () => {
  const getAdvances = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `accounts-receivable/advances-to-oe/printing-forms/working-paper/${formData.branch_code}/${formData.acctcode}/${formData.year}/${formData.date}`
    );

    const { responseURL } = response?.request;

    window.open(
      responseURL,
      'Printing of Working Paper',
      `Working Paper - ${formData.branch_code}/${formData.acctcode}`
    );
  };

  return {
    getAdvances,
  };
});
export default useWorkingPaperStore;
