import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableNativeFeedback } from 'react-native';
import Header from '../../headers/headerWIcon';
import SettingsIcon from '../../../icons/settings';
import RangeSlider from '../../sliders/rangeSlider';
import TextInputModal from '../../modals/textInputModal';
import SelectionList from '../../picker';
import ToggleSwitch from '../../switch';
import i18n from "../../../i18n";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import SelectionListModal from '../../../components/modals/newRide/selectionListModal';
import * as WebBrowser from 'expo-web-browser';
import { getUserDataDownloadToken, deleteAccount } from '../../../api/userApi';
import { logout } from '../../../api/authApi';


export default class Settings extends React.Component {
    constructor(props) {
        super(props);
        this.handleShowMyDistToFriendsToggle = this.handleShowMyDistToFriendsToggle.bind(this);
        this.handleShowEmergencyPhoneToggle = this.handleShowEmergencyPhoneToggle.bind(this);
        this.navigation = this.props.navigation
        this.state = {
            prefs: {
                avgSpd: 0,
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
            showMyDistForFriends: false,
            showEmergencyPhone: false,
            //UI states
            isModalVisible: false,
            isRideGroupTypeModalVisible: false,
            isRideBikeTypeModalVisible: false
        };
    }

    async componentDidMount() {
        let prefs = await AsyncStorage.getItem('settings')
        this.setState({ prefs: JSON.parse(prefs) })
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
        .then(res => {
            SecureStore.deleteItemAsync("refreshToken")
            SecureStore.deleteItemAsync("accessToken")
            this.navigation.replace("GetStarted")
        })
        .catch(err => {
            alert(err.message)
        })
    }

    async deleteAccount() {
        deleteAccount()
        .then(res => {
            SecureStore.deleteItemAsync("refreshToken")
            SecureStore.deleteItemAsync("accessToken")
            this.navigation.replace("GetStarted")
        })
        .catch(err => {
            alert(err.message)
        })
    }

    handleDownloadUserData() {
        getUserDataDownloadToken()
            .then(res => {
                WebBrowser.openBrowserAsync(
                    `http://192.168.1.11:8080/gdpr/userData?token=${res.token}`
                )
            }) 
            .catch(err => {
                alert(i18n.t("error"))
            })
    }

    render() {
        let optionsList = [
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
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("defaultAvgSpeed")}</Text>
                        <Text style={styles.optionValue}>{this.state.prefs.avgSpd} km/h</Text>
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
                id: '9', component: <TouchableNativeFeedback
                    onPress={() => { this.deleteAccount() }}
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
                id: '10', component: <TouchableNativeFeedback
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
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("settingsTitle")} navigation={this.props.navigation}
                    icon={<SettingsIcon style={styles.headerIcon} fill={"#fff"} />} />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20, backgroundColor: '#f1f1f1'
                    }}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? { backgroundColor: '#fff' } : { backgroundColor: '#f1f1f1' }}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isModalVisible}
                defaultValue={this.state.prefs.avgSpd.toString()}
                placeholder={i18n.t("avgSpeed")}
                onSubmit={(value) => {
                    this.updatePrefs({ avgSpd: value })
                    this.setState({ isModalVisible: false })
                }}
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title={i18n.t("avgSpeed")}
            />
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
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#589F6F',
    },

    flatList: {
        backgroundColor: '#fff',
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: '200',
        opacity: 0.5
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