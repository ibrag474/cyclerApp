import React from 'react';
import { StyleSheet, View, FlatList, Text, Image } from 'react-native';
import JoinRideBtn from '../buttons/joinRideButton';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter'

const DATA = [
    { id: '1', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 3 },
    { id: '2', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 15 },
    { id: '3', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 1 },
    { id: '4', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "150 km", avgSpeed: "30 km/h", time: "2 h", participants: 3 },
    { id: '5', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 4 },
    { id: '6', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 8 },
    { id: '7', startPoint: "10 km", date: "Sep 28", startTime: "14:00", distance: "50 km", avgSpeed: "30 km/h", time: "2 h", participants: 5 },
]

const rideItem = ({ item }) => (
    <View style={styles.item}>
        <Image
            style={styles.rideRoutePic}
            source={require('../../icons/mapas.png')}
        />
        <View style={styles.itemLeft}>
            <Text style={styles.text}>{item.startPoint}</Text>
            <Text style={styles.text}>{item.date}</Text>
            <Text style={styles.text}>{item.startTime}</Text>
        </View>
        <View style={styles.itemMiddle}>
            <Text style={styles.participantsText}>{item.participants}</Text>
        </View>
        <View style={styles.itemRight}>
            <Text style={styles.text}>{item.distance}</Text>
            <Text style={styles.text}>{item.avgSpeed}</Text>
            <Text style={styles.text}>{item.time}</Text>
        </View>
        <View style={styles.joinBtnView}>
            <JoinRideBtn />
        </View>
    </View>
);

export class RideList extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    render() {
        return (
            <View style={styles.container}>
                <FlatList
                    style={styles.flatList}
                    data={DATA}
                    renderItem={rideItem}
                    keyExtractor={item => item.id}
                />
            </View>
        );
    }
}

export class RideListWHeader extends RideList {
    render() {
        return (
            <View style={styles.container} style={{paddingTop: 0}}>
                <FlatList
                    ListHeaderComponent={<Header title={this.props.title} navigation={this.navigation}
                        icon={filterIcon} />}
                    style={styles.flatList}
                    data={DATA}
                    renderItem={rideItem}
                    keyExtractor={item => item.id}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E6E6E6',
        height: '100%',
        width: '100%',
        paddingTop: 25
    },

    flatList: {
        backgroundColor: '#E6E6E6',
    },

    item: {
        backgroundColor: '#2C2C2C',
        borderRadius: 25,
        marginVertical: 2,
        marginHorizontal: 0,
        height: 274,
    },

    rideRoutePic: {
        height: '62%',
        width: '100%',
        opacity: 0.8,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
    },

    itemLeft: {
        position: 'absolute',
        left: 30,
        bottom: 0,
        width: 60,
        height: '32%'
    },

    itemMiddle: {
        position: 'absolute',
        height: '32%',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },

    itemRight: {
        position: 'absolute',
        right: 20,
        bottom: 0,
        width: 60,
        height: '32%'
    },

    text: {
        fontSize: 16,
        color: '#fff'
    },

    participantsText: {
        color: '#757575',
        fontSize: 45,
    },

    joinBtnView: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 78,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1
    }
});