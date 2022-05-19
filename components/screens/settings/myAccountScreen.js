import React from 'react';
import {
    StyleSheet, Text, View, FlatList, TouchableNativeFeedback,
    Appearance as Appr
} from 'react-native';
import Header from '../../headers/headerWIcon';
import SettingsIcon from '../../../icons/settings';
import i18n from "../../../i18n";
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import ConfirmationModal from '../../modals/confirmationModal';
import { getUserDataDownloadToken, deleteAccount } from '../../../api/userApi';
import { logout } from '../../../api/authApi';
import { BASE_URL } from '@env'


export default class MyAccount extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {
            isConfirmAccDeleteModalVisible: false
        }
    }

    async signOut() {
        const refresh_token = await SecureStore.getItemAsync('refreshToken')
        logout(refresh_token)
            .then(async res => {
                await SecureStore.deleteItemAsync("refreshToken")
                await SecureStore.deleteItemAsync("accessToken")
                this.navigation.replace("GetStarted")
            })
            .catch(async err => {
                if (err.expired && err.tokenType === "REFRESH") {
                    await SecureStore.deleteItemAsync("refreshToken")
                    await SecureStore.deleteItemAsync("accessToken")
                    this.navigation.replace("GetStarted")
                }
            })
    }

    async deleteAccount() {
        deleteAccount()
            .then(async res => {
                await SecureStore.deleteItemAsync("refreshToken")
                await SecureStore.deleteItemAsync("accessToken")
                this.navigation.replace("GetStarted")
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    handleDownloadUserData() {
        getUserDataDownloadToken()
            .then(res => {
                WebBrowser.openBrowserAsync(
                    `${BASE_URL}gdpr/userData?token=${res.token}`
                )
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), i18n.t("error"))
            })
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => {
                        this.handleDownloadUserData()
                    }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("getAllUserData")}</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },

            {
                id: '2', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isConfirmAccDeleteModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("deleteAccount")}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.signOut() }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("signout")}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                </TouchableNativeFeedback>
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("account")} navigation={this.props.navigation}
                    icon={<SettingsIcon style={styles.headerIcon} fill={"#fff"} />} />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={[{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20
                    }, styles.unequalOptionBackground]}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? styles.equalOptionBackground : styles.unequalOptionBackground}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            <ConfirmationModal
                visible={this.state.isConfirmAccDeleteModalVisible}
                title={i18n.t("deleteAccount")}
                onSubmit={() => {
                    this.setState({ isConfirmAccDeleteModalVisible: false })
                    this.deleteAccount()
                }}
                closeBtn={true}
                submitBtnTitle={i18n.t("yes")}
                closeBtnTitle={i18n.t("no")}
                onClose={() => {
                    this.setState({ isConfirmAccDeleteModalVisible: false })
                }}
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#589F6F',
    },

    flatList: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: '200',
        opacity: 0.5,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});