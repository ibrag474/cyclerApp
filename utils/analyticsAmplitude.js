import { Amplitude } from '@amplitude/react-native'
import { AMPLITUDE_API_KEY } from '@env'

import { requestTrackingPermissionsAsync, getTrackingPermissionsAsync } from 'expo-tracking-transparency';

let isInitialized = false, ampInstance = null
const apiKey = AMPLITUDE_API_KEY


export async function init() {
    const { granted, canAskAgain } = await getTrackingPermissionsAsync();
    if (isInitialized || !apiKey) {
        return
    }
    function start() {
        ampInstance = Amplitude.getInstance()
        ampInstance.init(apiKey)
        isInitialized = true
    }
    if (granted) {
        start()
    } else if (canAskAgain) {
        const { status } = await requestTrackingPermissionsAsync();
        if (status === "granted") {
            start()
        }
    }

}

export async function track(event, options) {
    await init()

    if (options) {
        Amplitude.logEventWithPropertiesAsync(event, options)
    } else {
        ampInstance.logEvent(event)
    }
}

export default {
    init,
    track
}