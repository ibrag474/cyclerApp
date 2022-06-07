import API from '../api/api';

export function getRideNotifications() {
    let promise = new Promise((resolve, reject) => {
        API.get('notifications/rides')
            .then(res => {
                resolve(res.data);
            })
            .catch(err => {
                console.log(err)
                reject(err.response.data.error);
            })
    });
    return promise;
}