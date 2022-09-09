import API from '../api/api';
import * as Device from 'expo-device';

export function loginWithEmail(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/login_email', {
            email: data.email,
            password: data.password
        })
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    })
    return promise
}

export function loginWithFacebook(accessToken) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/login_fb', {
            modelName: Device.modelName
        }, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        })
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function loginWithGoogle(idToken) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/login_google', {
            idToken: idToken,
            modelName: Device.modelName
        }, {})
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getGoogleFitAuthLink() {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/get_google_fit_auth_link')
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise
}

export function sendGoogleFitTokenObtainmentCode(code) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/auth_google_fit', {
            code: code
        })
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise
}

export function loginWithApple(token, fullName) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/login_apple', {
            token: token,
            modelName: Device.modelName,
            givenName: fullName.givenName,
            familyName: fullName.familyName
        }, {})
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function registerWithEmail(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/register', data)
            .then(res => {
                resolve(res);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function forgotPassword(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/forgot_pswd', data)
            .then(res => {
                resolve(res);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function resetPassword(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/reset_pswd', data)
            .then(res => {
                resolve(res);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function resendEmailConfirmation(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/resend_email', data)
            .then(res => {
                resolve(res);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function logout(refreshToken) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/logout', null, { headers: { refreshToken: refreshToken } })
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}

export function registerPushToken(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('notifications/token', {
            pushToken: data.data
        })
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}