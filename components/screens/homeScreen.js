import React from 'react'
import { StyleSheet, View } from 'react-native'
import BottomNav from '../bottomNav'
import { RideList } from '../rides/rideList'
import { nearbyRides } from '../../api/ridesApi'
import * as Location from 'expo-location'
import i18n from '../../i18n'
import AsyncStorage from '@react-native-async-storage/async-storage'
import locationPermission from '../../utils/locationPermission'
import getNearbyUserNumber from '../../utils/usersInAreaCounter'
import NewRideNotificationFetch from '../../utils/NewRidesNotificationFetch';

const newRideNotificationFetch = NewRideNotificationFetch.defineTask()
newRideNotificationFetch.registerBackgroundFetchAsync()

export default class HomeScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.loadNearbyUsers = this.loadNearbyUsers.bind(this)
        this.loadNearbyRides = this.loadNearbyRides.bind(this)
        this.state = { rides: [], coords: {}, loading: false, nearbyUsers: 0 }
    }

    async componentDidMount() {
        if (await this.getUserLocation()) {
            this.loadNearbyUsers()
            this.loadNearbyRides()
        }
    }

    componentDidUpdate() {
        try {
            if (this.props.route.params.refresh) {
                this.loadNearbyRides()
                this.props.route.params.refresh = false
            }
            if (this.props.route.params.rideEdited) {
                this.loadNearbyRides()
                this.props.route.params.rideEdited = false
            }
        } catch (e) {

        }
    }

    async getUserLocation() {
        const result = await new Promise(async (resolve, reject) => {
            if (await locationPermission()) {
                await Location.getLastKnownPositionAsync({ accuracy: Location.Accuracy.High })
                    .then(({ coords }) => {
                        this.setState({ coords: coords })
                        resolve(true)
                    })
                    .catch(async err => {
                        console.log(err)
                        await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
                            .then(({ coords }) => {
                                this.setState({ coords: coords })
                                resolve(true)
                            })
                            .catch(err => {
                                console.log(err)
                                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
                                resolve(false)
                            })
                    })
            } else {
                resolve(false)
            }
        })
        return result
    }

    async loadNearbyUsers() {
        const nearbyUserNumber = await getNearbyUserNumber(this.state.coords)
            .catch(e => { })
        this.setState({ nearbyUsers: nearbyUserNumber })
    }

    async loadNearbyRides(loadMore) {
        this.setState({ loading: true })
        if (Object.keys(this.state.coords).length == 0) {
            await this.getUserLocation()
        }
        let rideFilters = await AsyncStorage.getItem('rides_filter')
        nearbyRides({
            coords: this.state.coords,
            filter: JSON.parse(rideFilters),
            range: loadMore ? this.state.rides.length : 0
        })
            .then(res => {
                if (loadMore) {
                    this.setState({ rides: this.state.rides.concat(res), loading: false })
                } else {
                    this.setState({ rides: res, loading: false })
                }
            })
            .catch(err => {
                this.setState({ loading: false })
                console.log(err)
            })
    }

    render() {
        return (
            <View style={styles.container}>
                <RideList
                    parentScreen={"Home"}
                    rideScreen={"Ride"}
                    onRefresh={this.loadNearbyRides}
                    refreshing={this.state.loading}
                    navigation={this.navigation}
                    rides={this.state.rides}
                    nearbyUsers={this.state.nearbyUsers}
                    onEndReached={() => {
                        // needs improvement - creates double request if rides % 10 is 0 and there are 10 rides in db
                        if (this.state.rides.length % 10 == 0) this.loadNearbyRides(true)
                        // else means no more upcomming, let's load past rides
                    }}
                    onEndReachedThreshold={1.5}
                />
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
})