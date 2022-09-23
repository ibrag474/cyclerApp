import React from 'react';
import {
    StyleSheet, Text, View, FlatList, TouchableNativeFeedback,
    Appearance as Appr, Alert
} from 'react-native';
import Header from '../../headers/headerWIcon';
import SettingsIcon from '../../../icons/settings';
import TextInputModal from '../../modals/textInputModal';
import i18n from "../../../i18n";
import AsyncStorage from '@react-native-async-storage/async-storage';
import SelectionListModal from '../../../components/modals/newRide/selectionListModal';
import UnitConverter from '../../../utils/UnitConverter';
import ToggleSwitch from '../../switch';
import ConfirmationModal from '../../modals/confirmationModal';
import { getUserDataDownloadToken, deleteAccount } from '../../../api/userApi';
import { logout } from '../../../api/authApi';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { BASE_URL } from '@env'

export default class Settings extends React.Component {
    constructor(props) {
        super(props);
        this.handleShowMyDistToFriendsToggle = this.handleShowMyDistToFriendsToggle.bind(this);
        this.handleShowEmergencyPhoneToggle = this.handleShowEmergencyPhoneToggle.bind(this);
        this.navigation = this.props.navigation;
        this.state = {
            prefs: {
                avgSpd: 0,
                measureSystem: "metric",
                use24Hour: true
            },
            groupTypes: [
                { label: i18n.t("all"), value: 'A' },
                { label: i18n.t("man"), value: 'M' },
                { label: i18n.t("woman"), value: 'W' },
            ],
            bikeTypes: [
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
                { label: "Gravel", value: "gravel" },
                { label: "Touring", value: "touring" },
            ],
            measureSystems: [
                { label: i18n.t("metric"), value: "metric" },
                { label: i18n.t("imperial"), value: "imperial" },
            ],
            ucInit: false,
            showMyDistForFriends: false,
            showEmergencyPhone: false,
            //UI states
            isModalVisible: false,
            isRideGroupTypeModalVisible: false,
            isRideBikeTypeModalVisible: false,
            isChooseMeasureSystemVisible: false,
            isConfirmAccDeleteModalVisible: false
        };
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        let prefs = await AsyncStorage.getItem('settings')
        this.setState({ prefs: JSON.parse(prefs), ucInit: true })
    }

    updatePrefs(items) {
        let newState = this.state.prefs
        for (let key in items) {
            if (items[key] !== "" && items[key] !== NaN)
                newState[key] = items[key]
        }
        AsyncStorage.setItem('settings', JSON.stringify(newState))
        this.setState({ prefs: newState })
    }

    handleShowMyDistToFriendsToggle() {
        this.setState({ showMyDistForFriends: !this.state.showMyDistForFriends });
    }

    handleShowEmergencyPhoneToggle() {
        this.setState({ showEmergencyPhone: !this.state.showEmergencyPhone });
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
        let optionsList = []
        if (this.state.ucInit) {
            optionsList = [
                /*{
                    id: '1', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("defaultDistance")}</Text>
                        <Text style={styles.optionValue}>
                            {this.state.prefs.preferedDistLow} - {this.state.prefs.preferedDistHigh}km
                        </Text>
                    </View>
                },
                {
                    id: '2', component: <RangeSlider
                        min={0}
                        max={150}
                        step={1}
                        low={this.state.prefs.preferedDistLow}
                        high={this.state.prefs.preferedDistHigh}
                        onValueChanged={(low, high) => this.updatePrefs({ preferedDistLow: low, preferedDistHigh: high })}
                    />
                },*/
                {
                    id: '1', component: <ToggleSwitch isEnabled={this.state.prefs.use24Hour}
                        changeState={() => {
                            this.updatePrefs({ use24Hour: !this.state.prefs.use24Hour })
                            Alert.alert(i18n.t("info"), i18n.t("restartRequired"))
                        }}
                        title={`${i18n.t("use24Hour")}`} />
                },
                {
                    id: '2', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isChooseMeasureSystemVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("prefMeasureSys")}</Text>
                            <Text style={styles.optionValue}>{i18n.t(this.state.prefs.measureSystem)}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '3', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("defaultAvgSpeed")}</Text>
                            <Text style={styles.optionValue}>{
                                this.uc.convert("speed", this.state.prefs.avgSpd)}
                                {` ${this.uc.getUnitTitle("speed")}`}
                            </Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '4', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideGroupTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("defaultGroupType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.prefs.groupType !== undefined ?
                                    this.state.groupTypes.find(bt => bt.value == this.state.prefs.groupType).label
                                    : null
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                /*{
                    id: '4', component: <SelectionList
                        title={i18n.t("defaultGroupType")}
                        items={this.state.groupTypes}
                        defaultValue={this.state.prefs.groupType}
                        updateSelection={(itemValue) => { this.updatePrefs({ groupType: itemValue }) }} />
                },*/
                /*{
                    id: '5', component: <SelectionList
                        title={i18n.t("defaultPrefBikeType")}
                        items={this.state.bikeTypes}
                        defaultValue={this.state.prefs.bikeType}
                        updateSelection={(itemValue) => { this.updatePrefs({ bikeType: itemValue }) }} />
                },*/
                {
                    id: '5', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideBikeTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("defaultPrefBikeType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.prefs.bikeType !== undefined ?
                                    this.state.bikeTypes.find(bt => bt.value == this.state.prefs.bikeType).label
                                    : null
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                /*{
                    id: '6', component: <ToggleSwitch isEnabled={this.state.showMyDistForFriends}
                        changeState={this.handleShowMyDistToFriendsToggle}
                        title={i18n.t("showMyDistToFriends")} />
                },*/
                {
                    id: '7', component: <TouchableNativeFeedback
                        onPress={() => { this.navigation.navigate('NotificationSettings', {}) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("notifications")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '8', component: <TouchableNativeFeedback
                        onPress={() => { this.navigation.navigate('LegalInfo', {}) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("legalInformation")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '9', component: <TouchableNativeFeedback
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
                    id: '10', component: <TouchableNativeFeedback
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
                    id: '11', component: <TouchableNativeFeedback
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

                /*{
                    id: '8', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("account")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '9', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("statistics")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '10', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View>
                            <View
                                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                                <Text style={styles.optionTitle}>{i18n.t("upgradeToGold")}</Text>
                                <Text style={styles.optionValue}>{'>'}</Text>
                            </View>
                            <View
                                style={{ flexDirection: 'column', width: '100%', height: 120 }}
                            >
                                <Text style={styles.goldTitle}>{i18n.t("goldBenefs")}</Text>
                                <Text style={styles.goldBenefs}>{i18n.t("goldBenefs1")}</Text>
                            </View>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '11', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("restorePurchase")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '12', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("privacyPolicy")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '13', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("terms")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '14', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("contactUs")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '15', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("language")}</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '16', component: <ToggleSwitch isEnabled={this.state.showEmergencyPhone}
                        changeState={this.handleShowEmergencyPhoneToggle}
                        title={i18n.t("shareMyEmergNumber")} />
                },*/
                /*{
                    id: '17', component: <TouchableNativeFeedback
                        onPress={() => { this.navigation.navigate('StravaLogin', {}) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>Strava login</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },*/
            ]
        }

        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("settingsTitle")} navigation={this.props.navigation}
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
            {
                this.state.ucInit ? <TextInputModal
                    type={"numeric"}
                    visible={this.state.isModalVisible}
                    defaultValue={this.uc.convert("speed", this.state.prefs.avgSpd).toString()}
                    placeholder={i18n.t("avgSpeed")}
                    onSubmit={(value) => {
                        this.updatePrefs({ avgSpd: this.uc.convertToMetric("speed", value) })
                        this.setState({ isModalVisible: false })
                    }}
                    onClose={() => { this.setState({ isModalVisible: false }) }}
                    title={i18n.t("avgSpeed")}
                /> : null
            }
            <SelectionListModal
                visible={this.state.isRideGroupTypeModalVisible}
                title={i18n.t("groupType")}
                options={this.state.groupTypes}
                onClose={() => this.setState({ isRideGroupTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ groupType: value })
                    this.setState({
                        isRideGroupTypeModalVisible: false
                    })
                }} />
            <SelectionListModal
                visible={this.state.isRideBikeTypeModalVisible}
                title={i18n.t("prefBikeType")}
                options={this.state.bikeTypes}
                onClose={() => this.setState({ isRideBikeTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ bikeType: value })
                    this.setState({ isRideBikeTypeModalVisible: false })
                }} />
            <SelectionListModal
                visible={this.state.isChooseMeasureSystemVisible}
                title={i18n.t("prefMeasureSys")}
                options={this.state.measureSystems}
                onClose={() => this.setState({ isChooseMeasureSystemVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ measureSystem: value })
                    this.setState({ isChooseMeasureSystemVisible: false })
                    setTimeout(function () {
                        Alert.alert(i18n.t("info"), i18n.t("restartRequired"))
                    }, 1000);
                }} />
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

    goldTitle: {
        width: '100%',
        textAlign: 'center',
        fontSize: 20,
        marginBottom: 17,
    },

    goldBenefs: {
        backgroundColor: '#cf9630',
        color: '#fff',
        textAlign: 'center',
        fontSize: 16,
        height: 50,
        width: '90%',
        borderRadius: 25,
        paddingTop: 13,
        alignSelf: 'center'
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});