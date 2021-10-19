import axios from 'axios'
import * as SecureStore from 'expo-secure-store';
import * as RootNavigation from '../RootNavigation.js';

const axiosInstance = axios.create({
  baseURL: "http://192.168.1.11:8080/"
});

axiosInstance.interceptors.request.use(async function (config) {
  let token = await SecureStore.getItemAsync('accessToken')
  config.headers.token = token
  return config;
});

axiosInstance.interceptors.response.use(function (response) {
  return response;
}, async function (error) {
  if (error.response.status == 401) {
    const originalRequest = error.config;
    if (error.response.data.error.tokenType === "ACCESS" && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh_token = await SecureStore.getItemAsync('refreshToken');
      axiosInstance.post('auth/refresh_token', {}, {
        headers: {
          refreshToken: refresh_token
        }
      })
        .then(res => {
          SecureStore.setItemAsync("accessToken", res.data.success.token);
          return axiosApiInstance(originalRequest);
        })
        .catch(err => {
          console.log(err)
          reject(err.response.data.error);
        })
    } else if (error.response.data.tokenType === "REFRESH") {
      SecureStore.deleteItemAsync('refreshToken')
      RootNavigation.navigate('Login', {
        title: 'Login',
        headerLeft: () => null
      })
    }
  }
  return Promise.reject(error);
});

export default axiosInstance
