import { defineStore } from 'pinia';
import { api, APIUrl } from 'src/boot/axios';
import { SessionStorage } from 'quasar';
import { ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';

const storeName = 'crj-store';
const authStore = useAuthStore();
const company = SessionStorage.getItem('company');
const currentUser = <ICurrentUser>authStore.getSessionStorage();

const useCRJStore = defineStore(storeName, () => {
  const UserId = currentUser.user.EmpId;

  const printCRJ = async (formData: { [key: string]: any }) => {
    if (
      formData.brcode == '002' ||
      formData.brcode == '004' ||
      formData.brcode == '011'
    ) {
      // WITH CRYPT
      // crjprint11
      window.open(
        `${APIUrl}/crj/print/crjprint11/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}/${UserId}`,
        `CRJ11_FROM_${formData.dateFrom}_TO_${formData.dateTo}`,
        'status=1,toolbar=1,menubar=1'
      );

      // crjprint1_expand
      window.open(
        `${APIUrl}/crj/print/crjprint1_expand/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
        `CRJ1_EXPAND_FROM_${formData.dateFrom}_TO_${formData.dateTo}`,
        'status=1,toolbar=1,menubar=1'
      );
    } else {
      // crjprint1
      window.open(
        `${APIUrl}/crj/print/crjprint1/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
        `CRJ1_FROM_${formData.dateFrom}_TO_${formData.dateTo}`,
        'status=1,toolbar=1,menubar=1'
      );

      // crjprint2
      window.open(
        `${APIUrl}/crj/print/crjprint2/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
        `CRJ2_FROM_${formData.dateFrom}_TO_${formData.dateTo}`,
        'status=1,toolbar=1,menubar=1'
      );

      // crjprint11_09182018
      window.open(
        `${APIUrl}/crj/print/crjprint11_09182018/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}/${UserId}`,
        `CRJ11_09182018_FROM_${formData.dateFrom}_TO_${formData.dateTo}`,
        'status=1,toolbar=1,menubar=1'
      );
    }

    // jvgatherdata1
  };

  // HERE
  const extractionCRJ = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `crj/extract/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`
    );
    console.log(response.data);

    if (response.status === 200) {
      const { data } = response;

      const result = data.map((dt: Array<object>, index: number) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const postCRJ = async (formData: object) => {
    const response = await api.post('crj/post', formData);

    if (response.status === 200) {
      const { data } = response;

      const result = data.map((dt: Array<object>, index: number) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const unpostCRJ = async (formData: object) => {
    const response = await api.post('crj/unpost', formData);

    if (response.status === 200) {
      const { data } = response;

      const result = data.map((dt: Array<object>, index: number) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getOrDetails = async (formData: object) => {
    const response = await api.post('crj/posted', formData);

    if (response.status === 200) {
      const { data } = response;

      const result = data.map((dt: Array<object>, index: number) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const checkDatas = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `crj/check-datas/${company}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`
    );
    return response;
  };

  return {
    printCRJ,
    extractionCRJ,
    postCRJ,
    unpostCRJ,
    getOrDetails,
    checkDatas,
  };
});

export { useCRJStore, storeName };
