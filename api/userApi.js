import API from '../api/api'

export function getPreferences() {
    let promise = new Promise((resolve, reject) => {
        API.get('user/settings')
            .then(res => {
                resolve(res.data.prefs)
            })
            .catch(err => {
                console.log(err)
                reject()
            })
    });
    return promise
}

export function getMyOrganizations() {
    let promise = new Promise((resolve, reject) => {
        API.get('user/organizations')
            .then(res => {
                resolve(res.data.organizations)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getMyStatistics() {
    let promise = new Promise((resolve, reject) => {
        API.get('user/statistics')
            .then(res => {
                resolve(res.data.statistics)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getUserCountInArea(lat, lon) {
    let promise = new Promise((resolve, reject) => {
        API.get('user/nearby', {
            params: {
                lat: lat,
                lon: lon,
            }
        })
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getUserPublicProfile(userid) {
    let promise = new Promise((resolve, reject) => {
        API.get('user/profile', {
            params: {
                userid: userid
            }
        })
            .then(res => {
                resolve(res.data.user)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function updatePreferences(data) {
    let promise = new Promise((resolve, reject) => {
        API.put('user/settings', data)
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function connectStrava(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('user/connect_strava', data)
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getUserDataDownloadToken() {
    let promise = new Promise((resolve, reject) => {
        API.get('gdpr/user_data_download_token')
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function deleteAccount() {
    let promise = new Promise((resolve, reject) => {
        API.delete('user/delete_account')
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