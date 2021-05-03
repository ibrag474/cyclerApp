import React from 'react';
import { StyleSheet, View, FlatList, Text, Image, TouchableNativeFeedback } from 'react-native'
import JoinRideBtn from '../buttons/joinRideButton'
import Header from '../headers/headerWIcon'
import filterIcon from '../../icons/filter'
import i18n from '../../i18n'
import ManageRideModal from '../modals/manageRideModal'
import { deleteRide } from '../../api/ridesApi'

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

const renderItem = (item, onPress, onLongPress) => (
    <TouchableNativeFeedback
        onPress={() => { onPress() }}
        onLongPress={() => { onLongPress() }}
        background={TouchableNativeFeedback.Ripple('#707070', true)}>
        <View style={styles.item}>
            <Image
                style={styles.rideRoutePic}
                source={{uri: item.mapImg}}
            />
            <View style={styles.itemLeft}>
                <Text style={styles.text}>{(item.from_me / 1000).toFixed(1)} km</Text>
                <Text style={styles.text}>{`${months[new Date(item.date).getMonth()]} ${new Date(item.date).getDate()}`}</Text>
                <Text style={styles.text}>{`${new Date(item.date).getHours()}:${new Date(item.date).getMinutes()}`}</Text>
            </View>
            <View style={styles.itemMiddle}>
                <Text style={styles.participantsText}>{item.participants}</Text>
            </View>
            <View style={styles.itemRight}>
                <Text style={styles.text}>{(item.distance / 1000).toFixed(1)} km</Text>
                <Text style={styles.text}>{item.avg_speed} km/h</Text>
                <Text style={styles.text}>{(item.duration / 60).toFixed(1)} h</Text>
            </View>
            <View style={styles.joinBtnView}>
                <JoinRideBtn />
            </View>
        </View>
    </TouchableNativeFeedback>
)

const ListEmptyComponent = () => (
    <View style={{ marginVertical: "70%" }}>
        <Text style={{textAlign: 'center', textAlignVertical: "center", opacity: 0.5}}>{i18n.t("noRidesFound")}</Text>
    </View>
)

export class RideList extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = { rides: [], refreshing: true }
    }

    componentDidMount() {
        this.setState({ rides: this.props.rides, refreshing: false })
    }

    componentDidUpdate() {
        if (this.props.rides != this.state.rides) {
            this.setState({ rides: this.props.rides, refreshing: false })
        } else if (this.props.refreshing != this.state.refreshing) {
            this.setState({ refreshing: this.props.refreshing })
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <FlatList
                    style={styles.flatList}
                    data={this.state.rides}
                    onRefresh={() => {
                        this.setState({refreshing: true})
                        this.props.onRefresh()
                    }}
                    refreshing={this.state.refreshing}
                    renderItem={({ item }) => renderItem(item, () => {
                        this.navigation.navigate('Ride', { rideId: item.id })
                    }, null)}
                    ListEmptyComponent={ <ListEmptyComponent/> }
                    keyExtractor={item => item.id}
                />
            </View>
        );
    }
}

export class RideListWHeader extends RideList {
    constructor(props) {
        super(props)
        this.handleRideDelete = this.handleRideDelete
        this.state = {
            rides: [],
            //UI states
            rideManageModalVisible: false
        }
    }

    handleRideDelete() {
        deleteRide(this.state.rideToManageId)
            .then(() => {
                let newRideList = this.state.rides
                    .filter(ride => ride.id !== this.state.rideToManageId)
                this.props.onDelRide(newRideList)
            })
            .catch(err => {
                console.log(err)
                alert(err.message)
            })
    }

    render() {
        return (
            <View style={styles.container} style={{ paddingTop: 0 }}>
                <FlatList
                    ListHeaderComponent={<Header title={this.props.title} navigation={this.navigation}
                        icon={filterIcon} />}
                    style={styles.flatList}
                    data={this.state.rides}
                    renderItem={({ item }) => renderItem(item, () => {
                        this.navigation.navigate('Ride', { rideId: item.id })
                    },
                        () => {
                            this.setState({ rideManageModalVisible: true, rideToManageId: item.id })
                        },
                    )}
                    keyExtractor={item => item.id}
                />
                <ManageRideModal
                    visible={this.state.rideManageModalVisible}
                    onEdit={() => {
                        this.navigation.navigate('EditRide', { rideId: this.state.rideToManageId })
                        this.setState({ rideManageModalVisible: false })
                    }}
                    onDelete={() => {
                        this.handleRideDelete()
                        this.setState({ rideManageModalVisible: false })
                    }}
                    onClose={() => { this.setState({ rideManageModalVisible: false }) }}
                    title={i18n.t("rideManageModalTitle")}
                    message={i18n.t("qRideManage")}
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
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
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