import * as Linking from 'expo-linking'
import { Alert, Platform } from 'react-native'
import i18n from "../i18n";

function linkToAppListingOnStore() {
    if (Platform.OS === "android") {
        Linking.openURL("https://play.google.com/store/apps/details?id=com.cyqler.cyqler")
    } else if (Platform.OS === "ios") {
        Linking.openURL("https://apps.apple.com/app/cyqler/id1581765840")
    }
}

export function promptToUpdate() {
    Alert.alert(
        i18n.t("updateRequired"),
        i18n.t("pleaseUpdate"),
        [{
            text: i18n.t("update"),
            onPress: () => {
                promptToUpdate()
                linkToAppListingOnStore()
            }
        }]
    )
}
