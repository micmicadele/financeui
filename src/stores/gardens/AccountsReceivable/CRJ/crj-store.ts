import { defineStore } from 'pinia';
import { api, APIUrl } from 'src/boot/axios';
import { ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';

const storeName = 'crj-store';
const authStore = useAuthStore();
const currentUser = <ICurrentUser>authStore.getSessionStorage();

const useCRJStore = defineStore(storeName, () => {
  const UserId = currentUser.user.EmpId;
  const user_brcode = currentUser.user.brcode;

  const printCRJ = async (formData: { [key: string]: any }) => {
    if (
      formData.brcode == '002' ||
      formData.brcode == '004' ||
      formData.brcode == '011'
    ) {
      // WITH CRYPT
      return [
        {
          name: 'CRJ',
          path: `${APIUrl}/crj/print/crjprint11/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}/${UserId}`,
        },
        {
          name: 'CRJ - Expansion',
          path: `${APIUrl}/crj/print/crjprint1_expand/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
        },
      ];
    } else {
      return [
        {
          path: `${APIUrl}/crj/print/crjprint1/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
          name: 'CRJ - Expansion',
        },
        {
          name: 'CRJ - Lots',
          path: `${APIUrl}/crj/print/crjprint2/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`,
        },
        {
          name: 'CRJ',
          path: `${APIUrl}/crj/print/crjprint11_09182018/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}/${UserId}`,
        },
      ];
    }
  };

  // HERE
  const extractionCRJ = async (formData: { [key: string]: any }) => {
    const response = await api.get(
      `crj/extract/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`
    );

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
      `crj/check-datas/${user_brcode}/${formData.brcode}/${formData.dateFrom}/${formData.dateTo}`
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
