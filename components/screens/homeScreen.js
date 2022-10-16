import React from 'react'
import {
    StyleSheet, View, Animated, ScrollView, RefreshControl, Appearance as Appr, Text,
    TouchableNativeFeedback, Image, Alert
} from 'react-native'
import { RideList } from '../rides/rideList'
import { nearbyRides, getOrganizationRides, getMyRides } from '../../api/ridesApi'
import { startStopActivity } from '../../api/organizationsApi'
import { getMyOrganizations } from '../../api/userApi'
import * as Location from 'expo-location'
import * as Device from 'expo-device'
import i18n from '../../i18n'
import AsyncStorage from '@react-native-async-storage/async-storage'
import locationPermission from '../../utils/locationPermission'
import getNearbyUserNumber from '../../utils/usersInAreaCounter'
import NewRideNotificationFetch from '../../utils/NewRidesNotificationFetch'
import SectionDropdownBtn from '../buttons/sectionDropdownBtn'
import NewRideButton from '../buttons/newRideButton'
import amp from "../../utils/analyticsAmplitude"
import Button from "../buttons/btnWithIcon"
import SettingsIcon from "../../icons/settings"
import MyAccountIcon from "../../icons/myAccount"
import BikeIcon from "../../icons/bikeMinimalistic"
import QuestionIcon from "../../icons/question"
import SelectionListModal from '../modals/newRide/selectionListModal'

const newRideNotificationFetch = NewRideNotificationFetch.defineTask()
newRideNotificationFetch.registerBackgroundFetchAsync()

export default class HomeScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.loadNearbyUsers = this.loadNearbyUsers.bind(this)
        this.loadNearbyRides = this.loadNearbyRides.bind(this)
        this.state = {
            myOrganizations: [],
            rides: [],
            myrides: [],
            coords: {},
            activeOrganization: "0",
            loading: false,
            nearbyUsers: 0,
            myRidesAnimation: new Animated.Value(1),
            recommendedRidesAnimation: new Animated.Value(1),
            isRecommendedRidesVisible: true,
            isMyRidesVisible: true,
            isMyOrganizationsModalVisible: false
        }
    }

    async componentDidMount() {
        getMyOrganizations()
            .then(async res => {
                if (res.length > 0) {
                    const activeOrganization
                        = await AsyncStorage.getItem("activeOrganization")
                    let orgs = res
                    orgs.unshift({ title: "Public", id: "0" })
                    if (orgs.findIndex(o => o.id == activeOrganization) != -1) {
                        this.setState({ myOrganizations: orgs, activeOrganization: activeOrganization })
                    } else {
                        this.setState({ myOrganizations: orgs })
                    }
                    this.getActivityRecordingStatus()
                } else {
                    this.setState({ activeOrganization: "0" })
                }
            })
            .catch(err => { console.log(err); console.log("err") })
        if (await this.getUserLocation()) {
            this.loadNearbyUsers()
            this.loadNearbyRides()
        }
    }

    getActivityRecordingStatus() {
        AsyncStorage.getItem("activityRecordingStatus")
            .then(code => {
                this.setState({ activityRecordingStatus: code })
            })
            .catch(err => { })
    }

    toggleMyRides() {
        if (!this.state.isMyRidesVisible) {
            Animated.timing(this.state.myRidesAnimation, {
                toValue: 1,
                duration: 500,
                useNativeDriver: false
            }).start()
            this.setState({ isMyRidesVisible: true })
        } else {
            Animated.timing(this.state.myRidesAnimation, {
                toValue: 0,
                duration: 500,
                useNativeDriver: false
            }).start()
            this.setState({ isMyRidesVisible: false })
        }
    }

    toggleRecommendedRides() {
        if (!this.state.isRecommendedRidesVisible) {
            Animated.timing(this.state.recommendedRidesAnimation, {
                toValue: 1,
                duration: 500,
                useNativeDriver: false
            }).start()
            this.setState({ isRecommendedRidesVisible: true })
        } else {
            Animated.timing(this.state.recommendedRidesAnimation, {
                toValue: 0,
                duration: 500,
                useNativeDriver: false
            }).start()
            this.setState({ isRecommendedRidesVisible: false })
        }
    }

    componentDidUpdate() {
        try {
            if (this.props.route.params.refresh) {
                this.loadNearbyRides()
                this.props.route.params.refresh = false
            }
            if (this.props.route.params.rideEdited) {
                this.loadNearbyRides()
                this.props.route.params.rideEdited = false
            }
        } catch (e) {

        }
    }

    async getUserLocation() {
        const result = await new Promise(async (resolve, reject) => {
            if (await locationPermission()) {
                await Location.getLastKnownPositionAsync({ accuracy: Location.Accuracy.High })
                    .then(({ coords }) => {
                        this.setState({ coords: coords })
                        resolve(true)
                    })
                    .catch(async err => {
                        console.log(err)
                        await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
                            .then(({ coords }) => {
                                this.setState({ coords: coords })
                                resolve(true)
                            })
                            .catch(err => {
                                console.log(err)
                                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
                                resolve(false)
                            })
                    })
            } else {
                resolve(false)
            }
        })
        return result
    }

    async loadNearbyUsers() {
        const nearbyUserNumber = await getNearbyUserNumber(this.state.coords)
            .catch(e => { })
        this.setState({ nearbyUsers: nearbyUserNumber })
    }

    async loadNearbyRides(loadMore) {
        this.setState({ loading: true })
        if (Object.keys(this.state.coords).length == 0) {
            await this.getUserLocation()
        }
        if (this.state.activeOrganization == "0") {
            let rideFilters = await AsyncStorage.getItem('rides_filter')
            nearbyRides({
                coords: this.state.coords,
                filter: JSON.parse(rideFilters),
                range: loadMore ? this.state.rides.length : 0
            })
                .then(res => {
                    if (loadMore) {
                        this.setState({ rides: this.state.rides.concat(res), loading: false })
                    } else {
                        this.setState({ rides: res, loading: false })
                    }
                })
                .catch(err => {
                    this.setState({ loading: false })
                    console.log(err)
                })
        } else {
            getOrganizationRides({
                coords: this.state.coords,
                range: loadMore ? this.state.rides.length : 0,
                organizationId: this.state.activeOrganization
            })
                .then(res => {
                    if (loadMore) {
                        this.setState({ rides: this.state.rides.concat(res), loading: false })
                    } else {
                        this.setState({ rides: res, loading: false })
                    }
                })
                .catch(err => {
                    this.setState({ loading: false })
                    console.log(err)
                })
        }
        getMyRides(this.state.coords, false, 0, this.state.activeOrganization)
            .then(res => {
                this.setState({ myrides: res })
            })
            .catch(err => {
                console.log(err)
            })
    }

    handleStartRideBtn() {
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
            .then(({ coords }) => {
                startStopActivity(coords.latitude, coords.longitude)
                    .then(res => {
                        AsyncStorage.setItem(
                            "activityRecordingStatus",
                            res.code
                        )
                        this.setState({ activityRecordingStatus: res.code })
                    })
                    .catch(err => {

                    })
            })
            .catch(err => {
                console.log(err)
                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
            })
    }

    handleOrganizationSelection(value) {
        this.setState(
            { activeOrganization: value, isMyOrganizationsModalVisible: false },
            () => this.loadNearbyRides(false)
        )
        AsyncStorage.setItem("activeOrganization", value)
    }

    render() {
        const myRidesHeightInterpolate
            = this.state.myRidesAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, this.state.myrides.length * 264],
            })
        const recommendedRidesHeightInterpolate
            = this.state.recommendedRidesAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, this.state.rides.length * 264],
            })

        const myRidesAnimatedStyles = {
            height: myRidesHeightInterpolate,
        }

        const recommendedRidesAnimatedStyles = {
            height: recommendedRidesHeightInterpolate,
        }

        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Button
                        icon={<MyAccountIcon
                            fill={Appr.getColorScheme() === "light" ? "#000" : "#FFF"}
                            style={{ width: 37, height: 37, position: "absolute", top: 8, left: 10 }} />}
                        onPress={() => {
                            amp.track('NAV_SETTINGS_CLICKED')
                            this.navigation.navigate('MyAccount', {})
                        }}
                        style={styles.settingsBtn} />
                    {
                        this.state.myOrganizations.length > 0 ?
                            <Button
                                icon={this.state.activeOrganization != 0 ? <Image
                                    style={{ width: 37, height: 37, borderRadius: 20 }}
                                    source={{ uri: this.state.myOrganizations.find(mo => mo.id == this.state.activeOrganization).logoUrl }}
                                /> :
                                    <Image
                                        style={{ width: 37, height: 37, borderRadius: 20 }}
                                        source={require("../../assets/icon.png")}
                                    />
                                }
                                onPress={() => {
                                    this.setState({ isMyOrganizationsModalVisible: !this.state.isMyOrganizationsModalVisible })
                                }}
                                style={[styles.settingsBtn, { position: "absolute", top: 6, left: 60 }]} />
                            : null
                    }

                    <Text style={[styles.nearbyUsersText, this.state.myOrganizations.length == 0 ? { left: 50 } : {}]}>
                        {i18n.t("nearbyUsersNumber", { nearbyUsers: this.state.nearbyUsers })}
                    </Text>
                    <Button
                        icon={<QuestionIcon
                            fill={Appr.getColorScheme() === "light" ? "#000" : "#FFF"}
                            style={{ width: 37, height: 37 }} />}
                        onPress={() => {
                            amp.track('NAV_SETTINGS_CLICKED')
                            this.navigation.navigate('WebView', {
                                uri: "https://cyqler.com/for-employee/#demo_movie"
                            })
                        }}
                        style={[styles.settingsBtn, { top: 6, right: 60 }]} />
                    <NewRideButton onPress={
                        () => {
                            amp.track('NAV_NEW_RIDE_CLICKED')
                            this.navigation.navigate('NewRide', { activeOrganization: this.state.activeOrganization })
                        }}
                        style={{ position: "absolute", top: 5, right: 10 }} />
                    <SelectionListModal
                        visible={this.state.isMyOrganizationsModalVisible}
                        title={"Organizations"}
                        options={
                            this.state.myOrganizations.map(o => {
                                return { value: o.id, label: o.title }
                            })
                        }
                        onSubmit={
                            (value) => {
                                this.handleOrganizationSelection(value)
                            }
                        }
                        onClose={() => this.setState({ isMyOrganizationsModalVisible: false })}
                    />
                </View>
                <ScrollView
                    refreshControl={
                        <RefreshControl
                            refreshing={this.state.loading}
                            onRefresh={this.loadNearbyRides} />
                    }
                >
                    <SectionDropdownBtn
                        title={i18n.t("myRidesTitle")}
                        onClick={() => { this.toggleMyRides() }}
                        arrowDirection={this.state.isMyRidesVisible} />
                    <Animated.View style={[{
                        width: "100%"
                    },
                        myRidesAnimatedStyles
                    ]}>
                        <RideList
                            parentScreen={"Home"}
                            rideScreen={"Ride"}
                            navigation={this.navigation}
                            rides={this.state.myrides}
                            onEndReached={() => {
                                // needs improvement - creates double request if rides % 10 is 0 and there are 10 rides in db
                                if (this.state.rides.length % 10 == 0) this.loadNearbyRides(true)
                                // else means no more upcomming, let's load past rides
                            }}
                            onEndReachedThreshold={1.5}
                        />
                    </Animated.View>
                    <SectionDropdownBtn
                        title={i18n.t("recomendedRides")}
                        onClick={() => { this.toggleRecommendedRides() }}
                        arrowDirection={this.state.isRecommendedRidesVisible} />
                    <Animated.View style={[{
                        width: "100%",
                    },
                        recommendedRidesAnimatedStyles
                    ]}>
                        <RideList
                            parentScreen={"Home"}
                            rideScreen={"Ride"}
                            navigation={this.navigation}
                            rides={this.state.rides}
                            nearbyUsers={this.state.nearbyUsers}
                            onEndReached={() => {
                                // needs improvement - creates double request if rides % 10 is 0 and there are 10 rides in db
                                if (this.state.rides.length % 10 == 0) this.loadNearbyRides(true)
                                // else means no more upcomming, let's load past rides
                            }}
                            onEndReachedThreshold={1.5}
                        />
                    </Animated.View>
                </ScrollView>
                {
                    this.state.activeOrganization != "0" ?
                        <TouchableNativeFeedback
                            onPress={() => { this.handleStartRideBtn() }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View style={[
                                styles.startRideBtn,
                                this.state.activityRecordingStatus === "started" ?
                                    { backgroundColor: "#c13c3c" }
                                    : { backgroundColor: "#589D6F" }

                            ]}>
                                <Text style={styles.startRideBtnTitle}>
                                    {
                                        this.state.activityRecordingStatus === "started" ?
                                            i18n.t("finishRide") : i18n.t("startRide")
                                    }
                                </Text>
                            </View>
                        </TouchableNativeFeedback> : null
                }
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        height: '100%',
        width: '100%',
        paddingTop: Device.manufacturer == "Apple" && Device.deviceYearClass >= 2017 ? 35 : 20
    },

    section: {
        flex: 1,
        width: "100%",
        marginTop: 20
    },

    header: {
        minHeight: 50,
        marginTop: 10
    },

    settingsBtn: {
        position: "absolute",
        top: "-5%",
        width: 37,
        height: 37,
        backgroundColor: "none"
    },

    nearbyUsersText: {
        position: "absolute",
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff",
        top: 10,
        left: 50,
        right: 50,
        fontSize: 18,
        textAlign: "center"
    },

    startRideBtn: {
        paddingTop: 10,
        paddingBottom: Device.manufacturer == "Apple" && Device.deviceYearClass >= 2017 ? 20 : 0,
        width: "100%",
        backgroundColor: "#589D6F",
    },

    startRideBtnTitle: {
        height: 40,
        color: "#fff",
        textAlign: "center",
        fontSize: 20,
        textTransform: 'uppercase'
    }
})