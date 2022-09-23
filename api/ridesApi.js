import API from '../api/api';

export function nearbyRides({ coords, filter, range }) {
    let promise = new Promise((resolve, reject) => {
        let params = { lat: coords.latitude, lon: coords.longitude }
        filter.maxStartDist !== null ? params.from_me = filter.maxStartDist * 1000 : null
        filter.avgSpdLow !== null ? params.avg_spd_min = filter.avgSpdLow : null
        filter.avgSpdHigh !== null && filter.avgSpdHigh <= 40 ? params.avg_spd_max = filter.avgSpdHigh : null
        filter.preferedDistLow !== null ? params.dist_min = filter.preferedDistLow * 1000 : null
        filter.preferedDistHigh !== null ? params.dist_max = filter.preferedDistHigh * 1000 : null
        filter.bikeType !== null ? params.bike_type = filter.bikeType : null
        filter.groupType !== null ? params.group_type = filter.groupType : null
        filter.rideDateLow !== null ? params.date_min = filter.rideDateLow : null
        filter.rideDateHigh !== null ? params.date_max = filter.rideDateHigh : null
        filter.wattsKgLow !== null ? params.watts_kg_min = filter.wattsKgLow : null
        filter.wattsKgHigh !== null ? params.watts_kg_max = filter.wattsKgHigh : null
        if (filter.rideTimeLow != 0 || filter.rideTimeHigh != 24) {
            const timeZoneOffsetInHours = new Date().getTimezoneOffset() / 60
            params.time_min = filter.rideTimeLow + timeZoneOffsetInHours
            params.time_max = filter.rideTimeHigh + timeZoneOffsetInHours
        }
        params.range = range
        API.get('rides/nearby', {
            params: params
        })
            .then(async res => {
                resolve(res.data.rides)
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getOrganizationRides({ coords, organizationId, range }) {
    let promise = new Promise((resolve, reject) => {
        let params = { 
            lat: coords.latitude, 
            lon: coords.longitude,
            organizationId: organizationId
        }
        params.range = range
        API.get('rides/organization', {
            params: params
        })
            .then(async res => {
                resolve(res.data.rides)
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getRide({ coords, id }) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/ride', {
            params: {
                lat: coords.latitude,
                lon: coords.longitude,
                id: id
            }
        })
            .then(async res => {
                resolve(res.data.ride)
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getRideParticipants({ id }) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/ride/participants', {
            params: {
                id: id
            }
        })
            .then(async res => {
                resolve(res.data.ride.participants)
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}


export function getMyStravaRide({ coords, id }) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/strava-ride', {
            params: {
                lat: coords.latitude,
                lon: coords.longitude,
                id: id
            }
        })
            .then(res => {
                resolve(res.data.ride);
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getMyRides(coords, pastRides, offset, organizationId) {
    let promise = new Promise((resolve, reject) => {
        let params = {
            lat: coords.latitude,
            lon: coords.longitude,
            range: offset
        }
        if (organizationId != null) params.organizationId = organizationId
        if (pastRides) params.pastRides = true
        API.get('rides/my', {
            params: params
        })
            .then(async res => {
                resolve(res.data.rides);
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function getMyStravaRides(coords) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/strava-my', {
            params: {
                lat: coords.latitude,
                lon: coords.longitude
            }
        })
            .then(res => {
                resolve(res.data.rides);
            })
            .catch(err => {
                console.log(err);
                reject(err.response.data.error);
            })
    });
    return promise
}

export function postRide(data) {
    let promise = new Promise((resolve, reject) => {
        let params = {}
        Object.assign(params, data)
        if (params.date === null) delete params.date
        API.post('rides/ride', params)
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

export function editRide(data) {
    let promise = new Promise((resolve, reject) => {
        API.put('rides/ride', data)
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

export function deleteRide(id) {
    let promise = new Promise((resolve, reject) => {
        API.delete('rides/ride', {
            params: {
                id: id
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

export function joinRide(id) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/join', {
            params: {
                id: id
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

export function leaveRide(id) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/leave', {
            params: {
                id: id
            }
        })
            .then(res => {
                resolve(res.data.success)
            })
            .catch(err => {
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getComments(rideId) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/comments', {
            params: {
                rideId: rideId
            }
        })
            .then(res => {
                resolve(res.data.comments)
            })
            .catch(err => {
                reject(err.response.data.error)
            })
    });
    return promise
}

export function getMuteDisqusStatus(rideId) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/comments/mute', {
            params: {
                rideId: rideId
            }
        })
            .then(res => {
                resolve(res.data.status)
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error)
            })
    });
    return promise
}

export function changeMuteDisqusStatus(rideId) {
    let promise = new Promise((resolve, reject) => {
        API.post('rides/comments/mute', {
            rideId: rideId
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

export function postComment(data) {
    let promise = new Promise((resolve, reject) => {
        API.post('rides/comment', data)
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