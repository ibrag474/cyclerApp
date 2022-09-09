import * as React from 'react';
import {
    StyleSheet, Appearance as Appr, Alert
} from 'react-native';
import i18n from "../../../i18n";
import { loginWithApple } from '../../../api/authApi';
import amp from "../../../utils/analyticsAmplitude"
import * as AppleAuthentication from 'expo-apple-authentication';


export default function LoginWithApple({ handleTokens }) {
    async function loginApple() {
        try {
            const credential = await AppleAuthentication.signInAsync({
                requestedScopes: [
                    AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                    AppleAuthentication.AppleAuthenticationScope.EMAIL,
                ],
            })
            loginWithApple(credential.identityToken, credential.fullName)
                .then(res => {
                    amp.track('LOGGED_IN_WITH_APPLE')
                    handleTokens(res)
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                    this.setState({ btnDisabled: false })
                })
        } catch (e) {
            this.setState({ btnDisabled: false })
            if (e.code === 'ERR_CANCELED') {
                Alert.alert(i18n.t("info"), i18n.t("loginCanceled"))
            } else {
                Alert.alert(i18n.t("error"), e.code)
            }
        }
    }

    return (
        <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={25}
            style={[styles.button, { backgroundColor: 'none' }]}
            onPress={() => { loginApple() }}
        />
    );
}

const styles = StyleSheet.create({
    icon: {
        width: 25,
        height: 25,
        marginVertical: 11,
        marginEnd: 4
    },

    button: {
        flexDirection: 'row',
        width: '80%',
        height: 50,
        borderRadius: 25,
        backgroundColor: Appr.getColorScheme() === "light" ? "#ffffff" : "#808080",
        borderColor: "#589F6F",
        borderWidth: 1,
        marginTop: 10,
        marginBottom: 10,
        justifyContent: "center"
    },

    buttonTitle: {
        fontSize: 20,
        textAlign: 'center',
        marginTop: 11,
        fontWeight: "500"
    },
});