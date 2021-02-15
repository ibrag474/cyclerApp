import API from '../api/api';

export function nearbyRides() {
    let promise = new Promise((resolve, reject) => {
        API.get('rides/nearby', {
            params: {
                lat: 54.5616,
                lon: 25.17,
                from_me: 20000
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