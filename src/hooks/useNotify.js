import { useQuasar } from 'quasar';

export const useNotify = () => {
  const $q = useQuasar();

  const showNotify = (type, message, time) => {
    time = time == null || time == undefined || time == '' ? 2000 : time;
    $q.notify({
      type: type,
      message: message,
      timeout: time,
      progress: true,
    });
  };

  const notifyObj = {
    timeout: 3000,
    progress: true,
  };
  const success = (message) => {
    $q.notify({
      ...notifyObj,
      message: message,
      type: 'positive',
    });
  };
  const danger = (message) => {
    $q.notify({
      ...notifyObj,
      message: message,
      type: 'negative',
    });
  };
  const warning = (message) => {
    $q.notify({
      message: message,
      ...notifyObj,
      type: 'warning',
    });
  };

  return {
    showNotify,
    success,
    danger,
    warning,
  };
};
