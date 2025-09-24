import { log } from 'console';
import moment from 'moment';
import { defineStore } from 'pinia';
import { date } from 'quasar';
import { api } from 'src/boot/axios';

const storeName = 'sj-store';

export const useSJStore = defineStore(storeName, () => {
  const formatDate = (dateStr: string): string => {
    const date = moment(
      dateStr,
      ['YY/MM/DD', 'YYYY/MM/DD', 'YYYY-MM-DD'],
      true
    );

    if (!date.isValid()) {
      throw new Error(`Invalid date format: ${dateStr}`);
    }

    return date.format('YYYY-MM-DD');
  };
  const printSJ = async (formData: object) => {
    // const dateFrom = formatDate(formData.date_from);
    // const dateTo = formatDate(formData.date_to);

    const response = await api.post(
      '/accounts-receivable/sales-journal/print',
      formData,
      {
        responseType: 'blob',
      }
    );

    return response;
  };

  // const printDBC = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/first/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printEXP = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/second/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printOLM = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/thirdM/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printOLC = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/thirdC/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printEPIC = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/epiC/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printEPIM = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/epiM/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  // const printEXPN = async (formData: {
  //   date_from: string;
  //   date_to: string;
  //   brcode: string;
  //   empid: string | number;
  // }) => {
  //   const dateFrom = formatDate(formData.date_from);
  //   const dateTo = formatDate(formData.date_to);
  //   const response = await api.get(
  //     `accounts-receivable/sales-journal/print/expansion/${dateFrom}/${dateTo}/${formData.brcode}/${formData.empid}`
  //   );
  //   return response;
  // };
  return {
    printSJ,
    // printDBC,
    // printEXP,
    // printOLM,
    // printOLC,
    // printEPIC,
    // printEPIM,
    // printEXPN,
  };
});
