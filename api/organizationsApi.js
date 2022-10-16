import API from '../api/api'

export function getUserNumber(organizationId) {
    let promise = new Promise((resolve, reject) => {
        API.get('organizations/participant_number', {
            params: {
                organization_id: organizationId
            }
        })
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err)
            })
    });
    return promise
}

export function joinOrganization(token) {
    let promise = new Promise((resolve, reject) => {
        API.post('organizations/join', {
            token: token
        })
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err)
            })
    });
    return promise
}

export function startStopActivity(lat, lon) {
    let promise = new Promise((resolve, reject) => {
        API.post('organizations/startstop_activity', {
            lat: lat,
            lon: lon
        })
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                console.log(err)
                reject(err)
            })
    });
    return promise
}

export function postChallenge(data) {
    let promise = new Promise((resolve, reject) => {
        let params = {}
        Object.assign(params, data)
        if (params.date === null) delete params.date
        API.post('organizations/challenge', params)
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