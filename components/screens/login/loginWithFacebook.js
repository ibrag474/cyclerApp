import * as React from 'react';
import * as Facebook from 'expo-auth-session/providers/facebook';
import { ResponseType, makeRedirectUri } from 'expo-auth-session';
import {
    StyleSheet, View, Text, TouchableNativeFeedback,
    Appearance as Appr, Alert
} from 'react-native';
import i18n from "../../../i18n";
import { loginWithFacebook } from '../../../api/authApi';
import amp from "../../../utils/analyticsAmplitude"


export default function LoginWithFacebook({ handleTokens }) {
    const [request, response, promptAsync] = Facebook.useAuthRequest({
        clientId: '3337751372997808',
        responseType: ResponseType.Token,
        redirectUri: makeRedirectUri({ useProxy: true })
    }, {
        useProxy: true
    });

    React.useEffect(() => {
        if (response?.type === 'success') {
            const { access_token } = response.params;
            loginWithFacebook(access_token)
                .then(res => {
                    amp.track('LOGGED_IN_WITH_FACEBOOK')
                    handleTokens(res)
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        } else if (response?.type === 'error') {
            Alert.alert(i18n.t("info"), i18n.t("loginCanceled"))
        }
    }, [response]);

    return (
        <TouchableNativeFeedback
            disabled={!request}
            onPress={() => { promptAsync() }}
        >
            <View style={styles.button}>
                <Text style={styles.buttonTitle}>{i18n.t("loginFB").toUpperCase()}</Text>
            </View>
        </TouchableNativeFeedback>
    );
}

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        width: '80%',
        height: 50,
        borderRadius: 25,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2a2a2a",
        marginTop: 10,
        marginBottom: 10,
    },

    buttonTitle: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 13,
        width: '100%'
    },
});