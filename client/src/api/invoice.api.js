import axiosInstance from './axiosInstance';

export const createInvoice = (data) =>
  axiosInstance.post('/invoices', data);

export const getInvoices = () =>
  axiosInstance.get('/invoices');