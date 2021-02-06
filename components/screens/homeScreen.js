import React from 'react';
import { StyleSheet, View } from 'react-native';
import BottomNav from '../bottomNav';
import { RideList } from '../rides/rideList';
import i18n from "../../i18n";

export default class HomeScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    render() {
        return (
            <View style={styles.container}>
                <RideList />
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