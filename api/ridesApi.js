import API from '../api/api';

export function nearbyRides({ coords, filter }) {
    let promise = new Promise((resolve, reject) => {
        let params = { lat: coords.latitude, lon: coords.longitude }
        filter.maxStartDist ? params.from_me = filter.maxStartDist * 1000 : null
        filter.avgSpdLow ? params.avg_spd_min = filter.avgSpdLow : null
        filter.avgSpdHigh ? params.avg_spd_max = filter.avgSpdHigh : null
        filter.preferedDistLow ? params.dist_min = filter.preferedDistLow * 1000 : null
        filter.preferedDistHigh ? params.dist_max = filter.preferedDistHigh * 1000 : null
        filter.bikeType ? params.bike_type = filter.bikeType : null
        filter.groupType ? params.group_type = filter.groupType : null
        filter.rideDateLow ? params.date_min = filter.rideDateLow : null
        filter.rideDateHigh ? params.date_max = filter.rideDateHigh : null
        filter.wattsKgLow ? params.watts_kg_min = filter.wattsKgLow : null
        filter.wattsKgHigh ? params.watts_kg_max = filter.wattsKgHigh : null
        if (filter.rideTimeLow != 0 || filter.rideTimeHigh != 24) {
            params.time_min = filter.rideTimeLow
            params.time_max = filter.rideTimeHigh
        }
        filter.onlyMyRides ? params.myRideOnly = filter.onlyMyRides : null
        filter.onlyFriendRides ? params.friendRide = filter.onlyFriendRides : null
        API.get('rides/nearby', {
            params: params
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

export function getRide({ coords, id }) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/ride', {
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

export function getMyStravaRide({coords, id}) {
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

export function getMyRides(coords) {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/my', {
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
        API.post('rides/ride', data)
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
                console.log(err)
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