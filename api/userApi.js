import API from '../api/api'

export function getPreferences() {
    let promise = new Promise((resolve, reject) => {
        API.get('user/settings')
            .then(res => {
                resolve(res.data.prefs)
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