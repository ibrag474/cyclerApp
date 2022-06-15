import React from 'react';
import {
    StyleSheet, View, Text, FlatList, TouchableNativeFeedback,
    Linking, Platform, Appearance as Appr, Alert
} from 'react-native';
import i18n from "../../../i18n";
import * as AppleAuthentication from 'expo-apple-authentication';
import { loginWithApple, loginWithFacebook, loginWithGoogle, logout, registerPushToken }
    from '../../../api/authApi';
import * as SecureStore from 'expo-secure-store';
import Svg, { Circle } from 'react-native-svg';
import Bicycler from '../../../icons/bicycler'
import * as Notifications from 'expo-notifications';
import getTermsOfUseUrl from '../../../utils/termsOfUseUrl';
import amp from "../../../utils/analyticsAmplitude"
import jwtDecode from "jwt-decode"
import OpenAppSettingsModal from '../../modals/openAppSettingsModal'
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginWithGoogle from './loginWithGoogle';
import LoginWithFacebook from './loginWithFacebook';
import { osName } from 'expo-device'
import * as Facebook from 'expo-facebook';
import * as Google from 'expo-google-app-auth';

const colorScheme = Appr.getColorScheme()
const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

export default class LoginScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation;
        this.amp = null
        this.loginApple = this.loginApple.bind(this);
        this.handleTokens = this.handleTokens.bind(this);
        this.state = { btnDisabled: false, isOpenAppSettingsModalVisible: false }
    }

    async registerPushToken() {
        let token = await Notifications.getExpoPushTokenAsync()
        registerPushToken(token)
            .catch((err) => console.error(err))
    }

    async handleTokens(res) {
        const userid = jwtDecode(res.refreshToken).userid
        amp.setUserId(userid)
        SecureStore.setItemAsync("refreshToken", res.refreshToken)
            .then(async () => {
                await SecureStore.setItemAsync("accessToken", res.accessToken)
                this.registerPushToken()
                const openAppSettingsModalShown =
                    await AsyncStorage.getItem("openAppSettingsModalShown")
                if (openAppSettingsModalShown == null) {
                    this.setState({ isOpenAppSettingsModalVisible: true })
                } else {
                    this.navigation.replace('Home')
                }
            }).catch(() => {
                logout(res.token).catch(() => { })
                Alert.alert(i18n.t("error"), i18n.t("loginErr"))
                this.setState({ btnDisabled: false })
            })
    }

    async loginApple() {
        this.setState({ btnDisabled: true })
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
                    this.handleTokens(res)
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

    async loginFb() {
        this.setState({ btnDisabled: true })
        try {
            await Facebook.initializeAsync({
                appId: "3337751372997808"
            });
            const {
                type,
                token,
                expirationDate,
                permissions,
                declinedPermissions,
            } = await Facebook.logInWithReadPermissionsAsync({
                permissions: ['public_profile', 'email'],
            });
            if (type === 'success') {
                // Get the user's name using Facebook's Graph API
                //const response = await (await fetch(`https://graph.facebook.com/me?access_token=${token}`)).json();
                loginWithFacebook(token)
                    .then(res => {
                        amp.track('LOGGED_IN_WITH_FACEBOOK')
                        this.handleTokens(res)
                    })
                    .catch(err => {
                        console.log(err)
                        Alert.alert(i18n.t("error"), err.message)
                        this.setState({ btnDisabled: false })
                    })
            } else {
                // type === 'cancel'
                Alert.alert(i18n.t("info"), i18n.t("loginCanceled"))
                this.setState({ btnDisabled: false })
            }
        } catch (err) {
            console.log(err)
            Alert.alert(i18n.t("error"), `Facebook Login Error: ${err.message}`);
            this.setState({ btnDisabled: false })
        }
    }

    async loginGoogle() {
        this.setState({ btnDisabled: true })
        const config = {
            scopes: ['profile', 'email'],
            androidStandaloneAppClientId: '85425270951-1be7p0c62jaiq6if50itj2h74jgqr6dq.apps.googleusercontent.com',
            androidClientId: '85425270951-b1bp2vu63dkej7346i1l1jj0buoi8brm.apps.googleusercontent.com',
            iosStandaloneAppClientId: "85425270951-f627jhreom6gqk0e609b1eidvnb0fnc5.apps.googleusercontent.com",
            iosClientId: "85425270951-ahb24ld2dm9b5us2fjdf3u0l44qd921a.apps.googleusercontent.com",
            clientId: '85425270951-1be7p0c62jaiq6if50itj2h74jgqr6dq.apps.googleusercontent.com'
        }
        const { type, idToken } = await Google.logInAsync(config);
        if (type === 'success') {
            loginWithGoogle(idToken)
                .then(res => {
                    this.handleTokens(res)
                })
                .catch(err => {
                    console.log(err)
                    alert(err.message)
                    this.setState({ btnDisabled: false })
                })
        } else {
            alert('Login failed.')
            this.setState({ btnDisabled: false })
        }
    }

    render() {
        let optionsList = [
            {
                id: '1', component: osName !== "Android" ?
                    <LoginWithFacebook handleTokens={(res) => { this.handleTokens(res) }} />
                    :
                    <TouchableNativeFeedback
                        disabled={this.state.btnDisabled}
                        onPress={() => { this.loginFb() }}
                    >
                        <View style={styles.button}>
                            <Text style={styles.buttonTitle}>{i18n.t("loginFB").toUpperCase()}</Text>
                        </View>
                    </TouchableNativeFeedback>
            },
            {
                id: '2', component: osName !== "Android" ?
                    <LoginWithGoogle handleTokens={(res) => this.handleTokens(res)} />
                    :
                    <TouchableNativeFeedback
                        disabled={this.state.btnDisabled}
                        onPress={() => { this.loginGoogle() }}
                    >
                        <View style={styles.button}>
                            <Text style={styles.buttonTitle}>{i18n.t("loginGOO").toUpperCase()}</Text>
                        </View>
                    </TouchableNativeFeedback>
            },
            {
                id: '3', component: <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={
                        Appr.getColorScheme() === "light" ?
                            AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE
                            :
                            AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    }
                    cornerRadius={25}
                    style={[styles.button, { backgroundColor: 'none' }]}
                    onPress={() => { if (!this.state.btnDisabled) this.loginApple() }}
                />
            },/*
            {
                id: '4', component: <TouchableNativeFeedback
                    onPress={() => { this.navigation.navigate('GuestHome') }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{i18n.t("loginGuest").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            }*/
        ]
        if (Platform.OS !== "ios") optionsList.splice(2, 1)
        return (
            <View style={styles.container}>
                <FlatList
                    ListHeaderComponent={
                        <View style={styles.header}>
                            <Svg style={styles.circle}>
                                <Circle
                                    cx="50"
                                    cy="100"
                                    r="300"
                                    stroke={svgCircleColors.stroke}
                                    strokeWidth="2px"
                                    fill={svgCircleColors.fill} />
                            </Svg>
                            <Bicycler style={styles.headerIcon} />
                            <Text style={styles.headerText}>{i18n.t("getStarted")}</Text>
                            <View style={styles.radiusMaker}></View>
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
                <OpenAppSettingsModal
                    visible={this.state.isOpenAppSettingsModalVisible}
                    onClose={async () => {
                        this.setState({ isOpenAppSettingsModalVisible: false })
                        await AsyncStorage.setItem("openAppSettingsModalShown", JSON.stringify(true))
                        this.navigation.replace('Home')
                    }}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        height: '100%',
        width: '100%'
    },

    flatList: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    header: {
        width: '100%',
        height: 400,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        alignItems: "center"
    },

    headerIcon: {
        marginTop: 40,
        width: 200,
        height: 252
    },

    headerText: {
        position: 'absolute',
        width: '100%',
        textAlign: 'center',
        fontSize: 34,
        fontWeight: 'bold',
        color: '#fff',
        bottom: 50,
        textShadowColor: '#000',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 10
    },

    footerText: {
        width: '100%',
        opacity: 0.5,
        textAlign: 'center',
        marginTop: 10,
        paddingStart: 20,
        paddingEnd: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    linkText: {
        fontWeight: "bold",
        color: "#589F6F",
        textDecorationLine: "underline"
    },

    radiusMaker: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 22,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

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

    listElement: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },

    circle: {
        position: 'absolute',
        right: '5%',
        zIndex: -1,
    },
});