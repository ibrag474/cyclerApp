import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RideListWHeader } from '../rides/rideList';
import i18n from "../../i18n";

export default class MyRides extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        return <View style={styles.container}>
            <RideListWHeader header={true} title={i18n.t("myRidesTitle")} navigation={this.props.navigation}/>
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});