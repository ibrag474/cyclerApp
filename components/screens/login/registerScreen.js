import React from 'react'
import {
    StyleSheet, View, TextInput, Alert, TouchableNativeFeedback, Text,
    Appearance as Appr
} from 'react-native'
import Header from "../../headers/smallHeader"
import i18n from "../../../i18n"
import amp from "../../../utils/analyticsAmplitude"
import { registerWithEmail } from "../../../api/authApi"
import AsyncStorage from '@react-native-async-storage/async-storage'

function checkRetypedPswd(password1, password2) {
    if (password1 === password2) return true
    else return false
}

function useRegisterWithEmail() {
    const [request, setRequest] = React.useState(false);
    const [response, setResponse] = React.useState(null);
    async function register(data) {
        setRequest(true)
        const response = await registerWithEmail(data)
            .catch(err => {
                if (err.code === "emailRegistered") {
                    Alert.alert(i18n.t("error"), i18n.t("emailRegistered"))
                } else {
                    Alert.alert(i18n.t("error"), err.msg);
                }
            })
        setResponse(response)
        setRequest(false)
    }
    return [request, response, register]
}

const RegisterScreen = (props) => {
    const [email, setEmail] = React.useState("")
    const [password, setPassword] = React.useState("")
    const [repassword, setRepassword] = React.useState("")
    const [name, setName] = React.useState("")
    const [surname, setSurname] = React.useState("")
    const [request, response, register] = useRegisterWithEmail()

    function handleRegisterBtnClick() {
        if (checkRetypedPswd(password, repassword)) {
            const data = {
                email: email,
                password: password,
                name: name,
                surname: surname
            }
            register(data)
        } else {
            Alert.alert(i18n.t("error"), i18n.t("pswdDoesNotMatch"))
        }
    }

    React.useEffect(() => {
        if (response != null) {
            if (response.status == 200) {
                amp.track('REGISTERED_WITH_EMAIL')
                AsyncStorage.setItem("justRegistered", "true")
                Alert.alert(
                    i18n.t("info"),
                    i18n.t("accCreationSuccess") + ' ' + i18n.t("emailConfirmationSent"),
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
            title={i18n.t("createAcc")} />
        <View style={styles.container}>
            <TextInput
                keyboardAppearance={"email-address"}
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
            <TextInput
                secureTextEntry={true}
                style={styles.credentialsInput}
                placeholder={i18n.t("reTypePassword")}
                defaultValue={repassword}
                onChangeText={(text) => setRepassword(text)}
            />
            <TextInput
                style={styles.credentialsInput}
                placeholder={i18n.t("name")}
                defaultValue={name}
                onChangeText={(text) => setName(text)}
            />
            <TextInput
                style={styles.credentialsInput}
                placeholder={i18n.t("surname")}
                defaultValue={surname}
                onChangeText={(text) => setSurname(text)}
            />

            <TouchableNativeFeedback
                disabled={request}
                onPress={() => handleRegisterBtnClick()}
            >
                <View style={styles.button}>
                    <Text style={styles.buttonTitle}>{i18n.t("createAcc")}</Text>
                </View>
            </TouchableNativeFeedback>
        </View>
    </View>

)
}

export default RegisterScreen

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
        borderColor: "#000",
        padding: 15,
        borderRadius: 10,
        justifyContent: "center",
        marginTop: 10,
        backgroundColor: "#fff",
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 3,
        shadowOpacity: 0.3,
        elevation: 5
    },

    button: {
        flexDirection: 'row',
        width: '100%',
        height: 50,
        borderRadius: 10,
        backgroundColor: "#589F6F",
        marginTop: 10,
        marginBottom: 10,
        justifyContent: "center"
    },

    buttonTitle: {
        fontSize: 20,
        textAlign: 'center',
        marginTop: 11,
        fontWeight: "500",
        color: "#fff"
    },
})