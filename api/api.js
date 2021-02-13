import axios from 'axios'

const axiosInstance = axios.create({
  baseURL: "http://192.168.1.15:8080"
});

axiosInstance.interceptors.request.use(function (config) {
  return config;
});

axiosInstance.interceptors.response.use(function (response) {
  return response;
}, function (error) {
  
  return Promise.reject(error);
});

export default axiosInstance
