import axios from 'axios'
import * as SecureStore from 'expo-secure-store';
import * as RootNavigation from '../RootNavigation.js';

const axiosInstance = axios.create({
<<<<<<< HEAD
  baseURL: "https://cyqler.com/internal-test-api/"
=======
  baseURL: "http://192.168.1.13:8080/"
>>>>>>> development
});

axiosInstance.interceptors.request.use(async function (config) {
  let token = await SecureStore.getItemAsync('loginToken')
  config.headers.token = token
  return config;
});

axiosInstance.interceptors.response.use(function (response) {
  return response;
}, function (error) {
  if (error.response.status == 401) {
    SecureStore.deleteItemAsync('loginToken')
    RootNavigation.navigate('Login', {
      title: 'Login',
      headerLeft: () => null
    })
  }

  return Promise.reject(error);
});

export default axiosInstance
