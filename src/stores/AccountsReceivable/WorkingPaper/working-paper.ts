import { defineStore } from 'pinia';

const storeName = 'working-paper-store';

const useWorkingPaperStore = defineStore(storeName, () => {
  const getAdvances = async (formData: { [key: string]: any }) => {
    window.open(
      `http://127.0.0.1:8000/printing-forms/accounts-receivable/advances-to-oe/working-paper/${formData.brcode}/${formData.acctcode}/${formData.year}/${formData.date}`,
      'Printing of Working Paper',
      'w1'
    );
  };

  return {
    getAdvances,
  };
});
export default useWorkingPaperStore;
