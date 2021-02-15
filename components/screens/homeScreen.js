import React from 'react';
import { StyleSheet, View } from 'react-native';
import BottomNav from '../bottomNav';
import { RideList } from '../rides/rideList';
import { nearbyRides } from '../../api/ridesApi';

export default class HomeScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {rides: []}
    }

    componentDidMount() {
        nearbyRides()
        .then(res => {
            this.setState({rides: res})
        })
        .catch(err => {
            console.log(err)
        })
    }

    render() {
        return (
            <View style={styles.container}>
                <RideList rides={this.state.rides} />
                <BottomNav navigation={this.navigation} />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E6E6E6',
        height: '100%',
        width: '100%'
    }
});