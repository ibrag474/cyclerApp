import React from 'react'
import { StyleSheet } from 'react-native'
import { RideListWHeader } from '../rides/rideList'
import { getMyRides } from '../../api/ridesApi'
import * as Location from 'expo-location'
import i18n from "../../i18n"
import MyIcon from "../../icons/bikeMinimalistic"

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
        this.state = { rides: [] }
    }

    async componentDidMount() {
        let { coords } = await Location.getLastKnownPositionAsync()
        .catch(err => {
            alert(i18n.t("getLocationErr"))
        })
        getMyRides(coords)
        .then(res => {
            this.setState({ rides: res })
        })
        .catch(err => {
            console.log(err)
            alert(err.message)
        })
    }

    render() {
        return <RideListWHeader 
            header={true} 
            rides={this.state.rides} 
            title={i18n.t("myRidesTitle")}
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