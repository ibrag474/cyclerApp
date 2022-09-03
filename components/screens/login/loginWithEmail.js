import * as React from 'react';
import {
    StyleSheet, View, Text, TouchableNativeFeedback,
    Appearance as Appr, Alert, TextInput
} from 'react-native';
import i18n from "../../../i18n";
import { loginWithEmail, forgotPassword, resendEmailConfirmation } from '../../../api/authApi';
import amp from "../../../utils/analyticsAmplitude"
import MailIcon from "../../../icons/mail"
import AsyncStorage from '@react-native-async-storage/async-storage'

function useLoginWithEmail() {
    const [request, setRequest] = React.useState(false);
    const [response, setResponse] = React.useState(null);
    async function login(data) {
        if (data.email.length > 0 && data.password.length > 0) {
            setRequest(true)
            const response = await loginWithEmail(data)
                .catch(err => { Alert.alert(i18n.t("error"), err.msg) })
            setResponse(response)
            setRequest(false)
        }
    }
    return [request, response, login]
}

function ForgotPassword(email) {
    function sendPswdResetRequest() {
        if (email.email.length == 0) {
            Alert.alert(i18n.t("info"), i18n.t("plsEnterEmail"))
        } else {
            forgotPassword({ email: email.email })
                .then(res => {
                    if (res.status == 200) {
                        Alert.alert(i18n.t("info"), i18n.t("pswdResetLinkSent"))
                    }
                })
                .catch(err => {
                    Alert.alert(i18n.t("error"), err.exception)
                })
        }
    }

    return <TouchableNativeFeedback
        onPress={() => sendPswdResetRequest()}
    >
        <View style={[styles.button, { borderWidth: 0 }]}>
            <Text style={styles.buttonTitle}>{i18n.t("forgotPswd").toUpperCase()}</Text>
        </View>
    </TouchableNativeFeedback>
}

function ResendConfirmationCode({ email }) {
    function sendAccConfirmLink() {
        if (email.length == 0) {
            Alert.alert(i18n.t("info"), i18n.t("plsEnterEmail"))
        } else {
            resendEmailConfirmation({ email: email })
                .then(res => {
                    if (res.status == 200) {
                        Alert.alert(i18n.t("info"), i18n.t("emailConfirmationSent"))
                    }
                })
                .catch(err => {
                    Alert.alert(i18n.t("error"), err.exception)
                })
        }
    }

    return <TouchableNativeFeedback
        onPress={() => sendAccConfirmLink()}
    >
        <View style={[styles.button, { borderWidth: 0 }]}>
            <Text style={styles.buttonTitle}>{i18n.t("resendConfirmation").toUpperCase()}</Text>
        </View>
    </TouchableNativeFeedback>
}

export default function LoginWithEmail({ navigation, handleTokens }) {
    const [toggle, setToggle] = React.useState(false)
    const [justRegistered, setJustRegistered] = React.useState("false")
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [request, response, login] = useLoginWithEmail()

    React.useEffect(() => {
        const getJustRegistered = async () => {
            const jr = await AsyncStorage.getItem("justRegistered")
            if (jr === "true") setJustRegistered(true)
            else setJustRegistered(false)
        }
        getJustRegistered()
        if (response != null) {
            amp.track('LOGGED_IN_WITH_EMAIL')
            AsyncStorage.setItem("justRegistered", "false")
            handleTokens(response)
        }
    }, [response])

    if (toggle) {
        return (
            <View style={styles.loginEmailContainer}>
                <TextInput
                    style={styles.credentialsInput}
                    placeholder={i18n.t("email")}
                    defaultValue={email}
                    onChangeText={(text) => setEmail(text)}
                />
                <TextInput
                    secureTextEntry={true}
                    style={styles.credentialsInput}
                    placeholder={i18n.t("password")}
                    defaultValue={password}
                    onChangeText={(text) => setPassword(text)}
                />
                <TouchableNativeFeedback
                    disabled={request}
                    onPress={() => { login({ email: email, password: password }) }}
                >
                    <View style={styles.button}>
                        <MailIcon style={styles.icon} />
                        <Text style={styles.buttonTitle}>{i18n.t("loginEmail").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
                <ForgotPassword email={email} />
                {
                    justRegistered ?
                        <ResendConfirmationCode email={email} /> : null
                }
                <TouchableNativeFeedback
                    onPress={() => navigation.navigate('Register')}
                >
                    <View>
                        <Text style={{ fontSize: 14, textAlign: "center" }}>
                            {i18n.t("createAcc")}
                        </Text>
                    </View>
                </TouchableNativeFeedback>
            </View>
        )
    } else {
        return (
            <View style={styles.loginEmailContainer}>
                <TouchableNativeFeedback
                    onPress={() => { setToggle(true) }}
                >
                    <View style={styles.button}>
                        <MailIcon style={styles.icon} />
                        <Text style={styles.buttonTitle}>{i18n.t("loginEmail").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            </View>
        )
    }
}

const styles = StyleSheet.create({
    loginEmailContainer: {
        width: "80%"
    },

    credentialsInput: {
        flexDirection: "row",
        height: 50,
        borderWidth: 1,
        borderColor: "#589F6F",
        padding: 15,
        borderRadius: 25,
        justifyContent: "center",
        marginTop: 10
    },

    icon: {
        width: 25,
        height: 25,
        marginVertical: 11,
        marginEnd: 4
    },

    button: {
        flexDirection: 'row',
        width: '100%',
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
        marginTop: 13,
    },
});