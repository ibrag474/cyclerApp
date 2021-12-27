import axios from 'axios'
import * as SecureStore from 'expo-secure-store';
import * as RootNavigation from '../RootNavigation.js';
import Constants from "expo-constants"
import { BASE_URL } from '@env'
import { promptToUpdate } from '../utils/promptToUpdate'

const axiosInstance = axios.create({
  baseURL: BASE_URL
});

axiosInstance.interceptors.request.use(async function (config) {
  let token = await SecureStore.getItemAsync('accessToken')
  config.headers.token = token
  config.headers.clientVersion = Constants.manifest.version
  return config;
});

axiosInstance.interceptors.response.use(function (response) {
  return response;
}, async function (error) {
  if (error.response.status == 401) {
    const originalRequest = error.config;
    console.log(error.response.data.error.tokenType)
    if (error.response.data.error.tokenType === "ACCESS" && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh_token = await SecureStore.getItemAsync('refreshToken');
      return axiosInstance.post('auth/refresh_token', {}, {
        headers: {
          refreshToken: refresh_token
        }
      })
        .then(res => {
          SecureStore.setItemAsync("accessToken", res.data.success.token);
          return axiosInstance(originalRequest);
        })
        .catch(err => {
          console.log(err)
        })
    } else {
      if (error.response.data.error.old_client) {
        promptToUpdate()
      }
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
