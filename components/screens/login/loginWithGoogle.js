import * as React from 'react';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import {
    StyleSheet, View, Text, TouchableNativeFeedback,
    Appearance as Appr, Alert
} from 'react-native';
import i18n from "../../../i18n";
import { loginWithGoogle } from '../../../api/authApi';
import amp from "../../../utils/analyticsAmplitude"
import Constants from 'expo-constants';

export default function LoginWithGoogle({ handleTokens }) {
    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
        scopes: ['profile', 'email'],
        androidClientId: '85425270951-i0640192mc784c9ql5c89064vdu2pd2s.apps.googleusercontent.com',
        iosClientId: "85425270951-f627jhreom6gqk0e609b1eidvnb0fnc5.apps.googleusercontent.com",
        expoClientId: '85425270951-91qem2q5gqvjm34g2o9cmgvlgm5us0c4.apps.googleusercontent.com',
        redirectUri: Platform.select({
            // iOS handles redirectUri perfectly fine on it's own
            ios: undefined,
            // Due to Expo's bug, we need to manually encode the redirectUri
            // https://github.com/expo/expo/issues/12044
            android: makeRedirectUri({
              // intent filter set up in app.config.js
              // must be the same as "package name" in Google Cloud Console
              native: `${Constants.manifest?.android?.package}.gauth://`,
            }),
          }),
    });

    React.useEffect(() => {
        if (response?.type === 'success') {
            const { id_token } = response.params;
            loginWithGoogle(id_token)
                .then(res => {
                    amp.track('LOGGED_IN_WITH_GOOGLE')
                    handleTokens(res)
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                    this.setState({ btnDisabled: false })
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
                <Text style={styles.buttonTitle}>{i18n.t("loginGOO").toUpperCase()}</Text>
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