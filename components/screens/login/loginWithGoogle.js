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
import GoogleIcon from "../../../icons/google"

export default function LoginWithGoogle({ handleTokens }) {
    const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
        scopes: ['profile', 'email'],
        androidClientId: '85425270951-1be7p0c62jaiq6if50itj2h74jgqr6dq.apps.googleusercontent.com',
        iosClientId: "85425270951-f627jhreom6gqk0e609b1eidvnb0fnc5.apps.googleusercontent.com",
        expoClientId: '85425270951-91qem2q5gqvjm34g2o9cmgvlgm5us0c4.apps.googleusercontent.com',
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
                <GoogleIcon style={styles.icon} />
                <Text style={styles.buttonTitle}>{i18n.t("loginGOO").toUpperCase()}</Text>
            </View>
        </TouchableNativeFeedback>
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
        fontSize: 16,
        textAlign: 'center',
        marginTop: 14,
    },
});