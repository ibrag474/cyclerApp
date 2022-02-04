import * as Location from 'expo-location';
import i18n from '../i18n'
import { Alert } from 'react-native'
import { BackHandler } from 'react-native';

const locationPermission = async () => {
    const result = await new Promise(async (resolve, reject) => {
        const requestPermission = async () => {
            let { status } = await Location.requestForegroundPermissionsAsync()
            if (status !== 'granted') {
                Alert.alert(
                    i18n.t("rejectedPermission"),
                    i18n.t("rejectedLocationPermission"),
                    [
                        {
                            text: i18n.t("exitBtn"),
                            onPress: () => { BackHandler.exitApp(); resolve(false) },
                            style: 'cancel'
                        },
                        {
                            text: i18n.t("grant"),
                            onPress: () => requestPermission()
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

export default locationPermission