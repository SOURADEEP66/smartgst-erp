import axiosInstance from './axiosInstance';

export const getCustomers = () => axiosInstance.get('/customers');
export const createCustomer = (data) => axiosInstance.post('/customers', data);
export const updateCustomer = (id, data) => axiosInstance.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => axiosInstance.delete(`/customers/${id}`);