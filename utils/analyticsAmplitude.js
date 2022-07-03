import { Amplitude } from '@amplitude/react-native'
import { AMPLITUDE_API_KEY } from '@env'

import { requestTrackingPermissionsAsync, getTrackingPermissionsAsync } from 'expo-tracking-transparency';

let isInitialized = false, ampInstance = null
const apiKey = AMPLITUDE_API_KEY


export async function init() {
    const promise = await new Promise(async (resolve, reject) => {
        const { granted, canAskAgain } = await getTrackingPermissionsAsync();
        if (isInitialized) {
            resolve()
            return
        } else if (!apiKey) {
            reject()
            return
        }
        function start() {
            ampInstance = Amplitude.getInstance()
            ampInstance.init(apiKey)
            isInitialized = true
        }
        console.log(canAskAgain)

        if (granted) {
            start()
            resolve()
        } else if (canAskAgain) {
            const { status } = await requestTrackingPermissionsAsync();
            if (status === "granted") {
                start()
                resolve()
            } else {
                reject()
            }
        }
    })
    return promise
}

export async function track(event, options) {
    init()
        .then(() => {
            if (isInitialized) {
                if (options) {
                    ampInstance.logEvent(event, options)
                } else {
                    ampInstance.logEvent(event)
                }
            }
        })
        .catch(err => { console.log(err) })
}

export default {
    init,
    track
}