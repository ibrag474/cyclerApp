import React from 'react'
import { StyleSheet, BackHandler } from 'react-native'
import { MyRideListWHeader } from '../rides/rideList'
import { getMyRides } from '../../api/ridesApi'
import * as Location from 'expo-location'
import i18n from "../../i18n"
import MyIcon from "../../icons/bikeMinimalistic"

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
        this.onBackPressed = this.onBackPressed.bind(this)
        this.navigation = this.props.navigation
        this.state = { rides: [], pastRides: false, rideListUpd: false }
    }

    onBackPressed() {
        if (this.state.rideListUpd) {
            this.navigation.navigate("Home", {rideEdited: true})
        } else {
            this.navigation.goBack()
        }
        return true
    }

    componentDidMount() {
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

    async loadMyRides() {
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                alert(i18n.t("getLocationErr"))
            })
        getMyRides(coords, this.state.pastRides)
            .then(res => {
                this.setState({ rides: res })
            })
            .catch(err => {
                console.log(err)
                alert(err.message)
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
                this.setState({ pastRides: !this.state.pastRides })
                this.loadMyRides()
            }}
            icon={<MyIcon style={styles.headerIcon} fill={"#fff"} />}
            navigation={this.props.navigation}
            onDelRide={(rides) => { 
                this.setState({ rides: rides, rideListUpd: true }) 
            }} />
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