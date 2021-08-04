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
        API.get('guest/nearby', {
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
        API.get('guest/ride', {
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