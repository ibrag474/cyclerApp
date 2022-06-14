import { Amplitude, Identify } from '@amplitude/react-native'
import { AMPLITUDE_API_KEY } from '@env'

let isInitialized = false, ampInstance = null
const apiKey = AMPLITUDE_API_KEY


export function init() {
    if (isInitialized || !apiKey) {
        return
    }

    /*ampInstance = Amplitude.getInstance()
    ampInstance.init(apiKey)*/
    isInitialized = true
}

export function setUserId(userid) {
    /*init()
    const identify = new Identify()
    identify.set("id", userid)
    ampInstance.identify(identify)*/
}

export function track(event, options) {
    /*init()

    if (options) {
        ampInstance.logEvent(event, options)
    } else {
        ampInstance.logEvent(event)
    }*/
}

export default {
    init,
    setUserId,
    track
}