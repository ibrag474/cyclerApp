import React from 'react'
import { StyleSheet } from 'react-native'
import { MyRideListWHeader } from '../rides/rideList'
import { getMyRides } from '../../api/ridesApi'
import * as Location from 'expo-location'
import i18n from "../../i18n"
import MyIcon from "../../icons/bikeMinimalistic"

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
        this.state = { rides: [], pastRides: false }
    }

    componentDidMount() {
        this.loadMyRides()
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
            header={true} 
            rides={this.state.rides} 
            title={i18n.t("myRidesTitle")}
            pastRides={this.state.pastRides}
            onPastRidesToggle={() => {
                this.setState({ pastRides: !this.state.pastRides })
                this.loadMyRides()
            }}
            icon={<MyIcon style={styles.headerIcon} fill={"#fff"} />}
            navigation={this.props.navigation}
            onDelRide={(rides) => {this.setState({rides: rides})}}/> 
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