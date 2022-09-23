import React from 'react';
import {
    StyleSheet, View, Text, FlatList, Image,
    Linking, Platform, Appearance as Appr, Alert,
    KeyboardAvoidingView, TouchableNativeFeedback
} from 'react-native';
import i18n from "../../../i18n";
import { logout, registerPushToken }
    from '../../../api/authApi';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import getTermsOfUseUrl from '../../../utils/termsOfUseUrl';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginWithGoogle from './loginWithGoogle';
import LoginWithApple from './loginWithApple';
import MailIcon from "../../../icons/mail"

export default class LoginScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation;
        this.amp = null
        this.handleTokens = this.handleTokens.bind(this);
        this.state = { btnDisabled: false }
    }

    async registerPushToken() {
        let token = await Notifications.getExpoPushTokenAsync({
            experienceId: "@ibrag474/cyqler"
        }).catch(e => console.error(e))
        registerPushToken(token)
            .catch((err) => console.error(err))
    }

    async handleTokens(res) {
        SecureStore.setItemAsync("refreshToken", res.refreshToken)
            .then(async () => {
                await SecureStore.setItemAsync("accessToken", res.accessToken)
                this.registerPushToken()
                const openAppSettingsModalShown =
                    await AsyncStorage.getItem("openAppSettingsModalShown")
                if (openAppSettingsModalShown == null) {
                    this.navigation.replace('AllowNotification')
                } else {
                    this.navigation.replace('Home')
                }
            }).catch(() => {
                logout(res.token).catch(() => { })
                Alert.alert(i18n.t("error"), i18n.t("loginErr"))
                this.setState({ btnDisabled: false })
            })
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <LoginWithGoogle handleTokens={(res) => this.handleTokens(res)} />
            },
            {
                id: '2', component: <LoginWithApple handleTokens={(res) => this.handleTokens(res)} />
            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.navigation.navigate("EmailLogin") }}
                >
                    <View style={styles.button}>
                        <MailIcon style={styles.icon} />
                        <Text style={styles.buttonTitle}>{i18n.t("loginEmail")}</Text>
                    </View>
                </TouchableNativeFeedback>
            }
        ]
        if (Platform.OS !== "ios") optionsList.splice(1, 1)
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <FlatList
                    ListHeaderComponent={
                        <View style={styles.header}>
                            <Image
                                source={require('../../../images/registration5.png')}
                                style={{ height: "84%" }}
                            />
                            <Text style={styles.headerText}>{i18n.t("getStarted")}</Text>

                        </View>
                    }
                    ListFooterComponent={
                        <View>
                            <Text style={styles.footerText}>
                                {i18n.t("footerText.0")}
                                <Text
                                    style={styles.linkText}
                                    onPress={
                                        () => Linking.openURL(getTermsOfUseUrl())
                                    }>
                                    {` ${i18n.t("footerTextTerms")}`}
                                </Text>
                                {i18n.t("footerText.1")}
                                <Text
                                    style={styles.linkText}
                                    onPress={
                                        () => Linking.openURL("https://cyqler.com/privacy-policy.html")
                                    }>
                                    {` ${i18n.t("footerTextPrivacy")}. `}
                                </Text>
                            </Text>
                        </View>
                    }
                    style={styles.flatList}
                    data={optionsList}
                    renderItem={({ item }) => {
                        return <View style={styles.listElement}>
                            {item.component}
                        </View>
                    }}
                    keyExtractor={item => item.id}
                />
            </KeyboardAvoidingView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        height: '100%',
        width: '100%'
    },

    flatList: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    header: {
        width: '100%',
        height: 520,
        backgroundColor: Appr.getColorScheme() === "light" ? "#ffffff" : "#808080",
        alignItems: "center"
    },

    headerText: {
        position: 'absolute',
        width: '100%',
        textAlign: 'center',
        fontSize: 34,
        fontWeight: 'bold',
        color: '#589F6F',
        bottom: 15,
    },

    footerText: {
        width: '100%',
        textAlign: 'center',
        marginVertical: 20,
        paddingStart: 20,
        paddingEnd: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff",
        fontSize: 16
    },

    linkText: {
        fontWeight: "bold",
        color: "#589F6F",
        textDecorationLine: "underline"
    },

    listElement: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },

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
        marginTop: "3.2%",
        fontWeight: "500"
    },
});