import * as Amplitude from 'expo-analytics-amplitude'
import { AMPLITUDE_API_KEY } from '@env'

let isInitialized = false
const apiKey = AMPLITUDE_API_KEY

export async function init() {
    if (isInitialized || !apiKey) {
        return
    }

    await Amplitude.initializeAsync(apiKey)
    isInitialized = true
}

export async function setUserIdAsync(userid) {
    await init()

    Amplitude.setUserIdAsync(userid)
}

export async function track(event, options) {
    await init()

    if (options) {
        Amplitude.logEventWithPropertiesAsync(event, options)
    } else {
        Amplitude.logEventAsync(event)
    }
}

export default {
    init,
    setUserIdAsync,
    track
}