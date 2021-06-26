import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback } from 'react-native';
import Header from '../../headers/headerWIcon';
import i18n from "../../../i18n";
import * as Location from 'expo-location';
import { getMyStravaRides } from '../../../api/ridesApi';
import PlusIcon from '../../../icons/plus';

export default class MyStravaRideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {
            rides: [],
            reloadedAfterStravaLogin: false
        }
    }

    componentDidMount() {
        this.load()
    }

    componentDidUpdate() {
        console.log(this.props.route.params.auth)
        if (this.props.route.params.auth && !this.state.reloadedAfterStravaLogin) {
            this.load()
            this.setState({reloadedAfterStravaLogin: true})
        }
    }

    async load() {
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                alert(i18n.t("getLocationErr"))
            })
        getMyStravaRides(coords)
            .then(res => {
                this.setState({ rides: res })
            })
            .catch(err => {
                if (err.code == "strvNotConn") {
                    this.navigation.navigate('StravaLogin', { from: "MyStravaRides" })
                } else {
                    console.log(err)
                    alert(err.message)
                }
            })
    }

    render() {
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("stravaRides")} navigation={this.navigation}
                    icon={<PlusIcon style={styles.headerIcon} fill={"#fff"} />} />}
                style={styles.flatList}
                data={this.state.rides}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20, backgroundColor: '#f1f1f1'
                    }}>
                        <TouchableNativeFeedback
                            onPress={() => { this.navigation.navigate('NewRide', { stravaRideId: item.id_str }) }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                                <Text style={styles.optionTitle}>{item.name}</Text>
                                <Text style={styles.optionValue}>{">"}</Text>
                            </View>
                        </TouchableNativeFeedback>
                    </View> :
                        <View style={index % 2 ? { backgroundColor: '#fff' } : { backgroundColor: '#f1f1f1' }}>
                            <TouchableNativeFeedback
                                onPress={() => { this.navigation.navigate('NewRide', { stravaRideId: item.id_str }) }}
                                background={TouchableNativeFeedback.Ripple('#707070', true)}
                            >
                                <View
                                    style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                                    <Text style={styles.optionTitle}>{item.name}</Text>
                                    <Text style={styles.optionValue}>{">"}</Text>
                                </View>
                            </TouchableNativeFeedback>
                        </View>
                }}
                keyExtractor={item => item.id}
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: '200',
        opacity: 0.5
    },
    
    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});