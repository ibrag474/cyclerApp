import React from 'react'
import { StyleSheet, BackHandler } from 'react-native'
import { MyRideListWHeader } from '../rides/rideList'
import { getMyRides } from '../../api/ridesApi'
import * as Location from 'expo-location'
import i18n from "../../i18n"
import MyIcon from "../../icons/bikeMinimalistic"
import AsyncStorage from '@react-native-async-storage/async-storage'

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
        this.onBackPressed = this.onBackPressed.bind(this)
        this.navigation = this.props.navigation
        this.state = { rides: [], pastRides: true, rideListUpd: false }
    }

    onBackPressed() {
        if (this.state.rideListUpd) {
            this.navigation.navigate("Home", { rideEdited: true })
        } else {
            this.navigation.goBack()
        }
        return true
    }

    async componentDidMount() {
        await this.loadPastRidesSetting()
        this.loadMyRides()
        BackHandler.addEventListener('hardwareBackPress', this.onBackPressed)
    }

    componentDidUpdate() {
        if (this.props.route.params.rideEdited) {
            this.props.route.params.rideEdited = false
            this.setState({ rideListUpd: true })
            this.loadMyRides()
        }
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackPressed)
    }

    async loadPastRidesSetting() {
        let showPastRides = await AsyncStorage.getItem("showPastRides")
        if (showPastRides != null) {
            this.setState({ pastRides: (showPastRides === 'true') })
        } else {
            AsyncStorage.setItem("showPastRides", JSON.stringify(this.state.pastRides))
        }
    }

    async loadMyRides(loadMore) {
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
            })
        getMyRides(coords, this.state.pastRides, loadMore ? this.state.rides.length : 0)
            .then(res => {
                if (loadMore) {
                    this.setState({ rides: this.state.rides.concat(res) })
                } else {
                    this.setState({ rides: res })
                }
            })
            .catch(err => {
                console.log(err)
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    render() {
        return <MyRideListWHeader
            rideListUpd={this.state.rideListUpd}
            parentScreen={"MyRides"}
            rides={this.state.rides}
            title={i18n.t("myRidesTitle")}
            pastRides={this.state.pastRides}
            onPastRidesToggle={() => {
                AsyncStorage.setItem("showPastRides", JSON.stringify(!this.state.pastRides))
                this.setState({ pastRides: !this.state.pastRides })
                this.loadMyRides()
            }}
            icon={<MyIcon style={styles.headerIcon} fill={"#fff"} />}
            navigation={this.props.navigation}
            onDelRide={(rides) => {
                this.setState({ rides: rides, rideListUpd: true })
            }}
            onEndReached={() => {
                if (this.state.rides.length % 10 == 0) this.loadMyRides(true)
                // else means no more upcomming, let's load past rides
            }}
            onEndReachedThreshold={1.5}
        />
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});