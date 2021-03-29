import API from '../api/api';

export function loginWithFacebook(accessToken) {
    let promise = new Promise((resolve, reject) => {
        API.post('auth/login_fb', {}, {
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
            idToken: idToken
        }, {})
            .then(res => {
                resolve(res.data.success);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);;
            })
    });
    return promise;
}

export function registerPushToken(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('notifications/token', {
            pushToken: data.data
        }, {
            headers: {
                token: data.userToken
            }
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