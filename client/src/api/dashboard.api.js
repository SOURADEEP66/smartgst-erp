import axiosInstance from './axiosInstance';

export const getSalesSummary = () => axiosInstance.get('/dashboard/sales-summary');
export const getGstSummary = () => axiosInstance.get('/dashboard/gst-summary');
export const getLowStock = () => axiosInstance.get('/dashboard/low-stock');
export const getTopProducts = () => axiosInstance.get('/dashboard/top-products');