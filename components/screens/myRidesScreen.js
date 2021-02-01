import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RideListWHeader } from '../rides/rideList';

const DATA = [
    { id: '1', title: "Filtras 1" },
    { id: '2', title: "Filtras 2" },
    { id: '3', title: "Filtras 3" },
    { id: '4', title: "Filtras 4" },
    { id: '5', title: "Filtras 5" },
    { id: '6', title: "Filtras 6" },
    { id: '7', title: "Filtras 7" },
]

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        return <View style={styles.container}>
            <RideListWHeader header={true} title={"My Rides"} navigation={this.props.navigation}/>
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});