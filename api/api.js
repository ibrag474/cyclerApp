import axios from 'axios'
import * as SecureStore from 'expo-secure-store';
import * as RootNavigation from '../RootNavigation.js';

const axiosInstance = axios.create({
<<<<<<< HEAD
<<<<<<< HEAD
  baseURL: "https://cyqler.com/internal-test-api/"
=======
  baseURL: "http://192.168.1.16:8080/"
>>>>>>> development
=======
  baseURL: "https://cyqler.com/internal-test-api/"
>>>>>>> 63af24b6e4d2f327e088e2b62b04c2199ff15f5c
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
