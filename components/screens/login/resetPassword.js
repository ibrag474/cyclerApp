import React from 'react'
import {
    StyleSheet, View, TextInput, Alert, TouchableNativeFeedback, Text,
    Appearance as Appr
} from 'react-native'
import Header from "../../headers/smallHeader"
import i18n from "../../../i18n"
import amp from "../../../utils/analyticsAmplitude"
import { resetPassword } from "../../../api/authApi"

function checkRetypedPswd(password1, password2) {
    if (password1 === password2) return true
    else return false
}

function useResetPassword() {
    const [request, setRequest] = React.useState(false);
    const [response, setResponse] = React.useState(null);
    async function reset(data) {
        setRequest(true)
        const response = await resetPassword(data)
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message);
            })
        setResponse(response)
        setRequest(false)
    }
    return [request, response, reset]
}

const ResetPasswordScreen = (props) => {
    const [password, setPassword] = React.useState("")
    const [repassword, setRepassword] = React.useState("")
    const [request, response, reset] = useResetPassword()

    function handleResetBtnClick() {
        if (checkRetypedPswd(password, repassword)) {
            const data = {
                code: props.route.params.code,
                password: password,
            }
            reset(data)
        } else {
            Alert.alert(i18n.t("error"), i18n.t("pswdDoesNotMatch"))
        }
    }

    React.useEffect(() => {
        if (response != null) {
            if (response.status == 200) {
                Alert.alert(
                    i18n.t("info"),
                    i18n.t("accCreationSuccess"),
                    [
                        { text: "OK", onPress: () => props.navigation.replace("Login") }
                    ]
                )
            }
        }
    }, [response])

    return (
        <View style={{ backgroundColor: "#FFF" }}>
            <Header onBack={() => props.navigation.goBack()}
                title={i18n.t("resetPassword")} />
            <View style={styles.container}>
                <TextInput
                    secureTextEntry={true}
                    style={styles.credentialsInput}
                    placeholder={i18n.t("password")}
                    defaultValue={password}
                    onChangeText={(text) => setPassword(text)}
                />
                <TextInput
                    secureTextEntry={true}
                    style={styles.credentialsInput}
                    placeholder={i18n.t("reTypePassword")}
                    defaultValue={repassword}
                    onChangeText={(text) => setRepassword(text)}
                />

                <TouchableNativeFeedback
                    disabled={request}
                    onPress={() => handleResetBtnClick()}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{i18n.t("save").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            </View>
        </View>

    )
}

export default ResetPasswordScreen

const styles = StyleSheet.create({
    container: {
        height: "100%",
        width: "100%",
        paddingHorizontal: 20,
        backgroundColor: "#fff"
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
})