import axios from 'axios'
import * as SecureStore from 'expo-secure-store';
import * as RootNavigation from '../RootNavigation.js';
import Constants from "expo-constants"
import { BASE_URL } from '@env'
import { promptToUpdate } from '../utils/promptToUpdate'

const axiosInstance = axios.create({
  baseURL: BASE_URL.toString()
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
    if (error.response.data.error.tokenType === "ACCESS" && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refresh_token = await SecureStore.getItemAsync('refreshToken');
        const accessTokenRes = await axiosInstance.post('auth/refresh_token', {}, {
          headers: {
            refreshToken: refresh_token
          }
        }).catch((err) => {
          console.log(err)
          alert("Failed to store new access token.")
        })

        await SecureStore.setItemAsync("accessToken", accessTokenRes.data.success.token)
          .catch(accessTokenErr => {
            console.log(accessTokenErr)
            alert("Failed to get new access token.")
          })
        originalRequest.headers.token = accessTokenRes.data.success.token
        return axiosInstance.request(originalRequest)
      } catch (e) {
        console.error(e)
      }
    } else if (error.response.data.error.old_client) {
      promptToUpdate()
    } else {
      SecureStore.deleteItemAsync('refreshToken')
        .then(() => {
          RootNavigation.navigate('Login', {
            title: 'Login',
            headerLeft: () => null
          })
        })
        .catch(err => {
          console.log(err)
          alert("Failed to delete your outdated refresh token.")
        })

    }
  }
  return Promise.reject(error);
});

export default axiosInstance
