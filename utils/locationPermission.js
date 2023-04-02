import * as Location from 'expo-location';
import i18n from '../i18n'
import { Alert, Linking, Platform, BackHandler } from 'react-native'

export const foregroundLocationPermission = async () => {
    const result = await new Promise(async (resolve, reject) => {
        const requestPermission = async () => {
            let { status } = await Location.requestForegroundPermissionsAsync()
            console.log(status)
            if (status !== 'granted') {
                let alertText = i18n.t("rejectedLocationPermission")
                if (Platform.OS === "ios") alertText += ` ${i18n.t("askToGrantLocationInIosSettings")}`
                Alert.alert(
                    i18n.t("rejectedPermission"),
                    alertText,
                    [
                        {
                            text: i18n.t("exitBtn"),
                            onPress: () => { BackHandler.exitApp(); resolve(false) },
                            style: 'cancel'
                        },
                        {
                            text: Platform.OS === "android" ? i18n.t("grant") : i18n.t("openSettingsBtn"),
                            onPress: () => {
                                if (Platform.OS === "ios") {
                                    Linking.openURL("app-settings:")
                                } else if (Platform.OS === "android") {
                                    requestPermission()
                                }
                            }
                        }
                    ]
                );
            } else {
                resolve(true)
            }
        }
        let permission = await Location.getForegroundPermissionsAsync()
        if (permission.status !== 'granted') {
            await requestPermission()
        } else {
            resolve(true)
        }
    })
    return result
}

export const checkForegroundLocationPermission = async () => {
    const result = await new Promise(async (resolve, reject) => {
        let permission = await Location.getForegroundPermissionsAsync()
        if (permission.status == 'granted') {
            resolve(true)
        } else {
            resolve(false)
        }
    })
    return result
}

export const backgroundLocationPermission = async () => {
    const result = await new Promise(async (resolve, reject) => {
        const requestPermission = async () => {
            let { status } = await Location.requestBackgroundPermissionsAsync()
            console.log(status)
            if (status !== 'granted') {
                let alertText = i18n.t("rejectedLocationPermission")
                if (Platform.OS === "ios") alertText += ` ${i18n.t("askToGrantLocationInIosSettings")}`
                Alert.alert(
                    i18n.t("rejectedPermission"),
                    alertText,
                    [
                        {
                            text: i18n.t("exitBtn"),
                            onPress: () => { BackHandler.exitApp(); resolve(false) },
                            style: 'cancel'
                        },
                        {
                            text: Platform.OS === "android" ? i18n.t("grant") : i18n.t("openSettingsBtn"),
                            onPress: () => {
                                if (Platform.OS === "ios") {
                                    Linking.openURL("app-settings:")
                                } else if (Platform.OS === "android") {
                                    requestPermission()
                                }
                            }
                        }
                    ]
                );
            } else {
                resolve(true)
            }
        }
        let permission = await Location.getBackgroundPermissionsAsync()
        if (permission.status !== 'granted') {
            Alert.alert(
                i18n.t("allowLocation"),
                i18n.t("backgroundLocationPermissionDisclosure"),
                [
                    {
                        text: i18n.t("no"),
                        onPress: () => { resolve(false) },
                        style: 'cancel'
                    },
                    {
                        text: i18n.t("grant"),
                        onPress: async () => {
                            if (Platform.OS === "ios") {
                                Linking.openURL("app-settings:")
                            } else if (Platform.OS === "android") {
                                await requestPermission()
                            }
                        }
                    }
                ]
            )
        } else {
            resolve(true)
        }
    })
    return result
}

export const checkBackgroundLocationPermission = async () => {
    const result = await new Promise(async (resolve, reject) => {
        let permission = await Location.getBackgroundPermissionsAsync()
        if (permission.status == 'granted') {
            resolve(true)
        } else {
            resolve(false)
        }
    })
    return result
}