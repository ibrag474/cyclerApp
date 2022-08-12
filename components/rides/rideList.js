import React from 'react';
import {
    StyleSheet, View, FlatList, Text, Image, TouchableNativeFeedback,
    Appearance as Appr, Alert, ScrollView
} from 'react-native'
import TextTicker from 'react-native-text-ticker'
import JoinRideBtn from '../buttons/newRideButton'
import Header from '../headers/headerWIcon'
import ParticipantsIcon from "../../icons/participants"
import CalendarIcon from '../../icons/calendar'
import DistanceIcon from '../../icons/distance'
import SpeedIcon from '../../icons/speed'
import Medal from "../../icons/medal"
import i18n from '../../i18n'
import ManageRideModal from '../modals/manageRideModal'
import { joinRide, leaveRide, deleteRide } from '../../api/ridesApi'
import ToggleSwitch from '../switch'
import Bicycler from "../../icons/bicycler"
import UnitConverter from '../../utils/UnitConverter'
import TimeConverter from '../../utils/TimeConverter'
import amp from '../../utils/analyticsAmplitude'

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")]

const weekDays = [i18n.t("sun"), i18n.t("mon"), i18n.t("tue"), i18n.t("wed"),
i18n.t("thu"), i18n.t("fri"), i18n.t("sat")]

const getTime = (hours, minutes) => {
    let timeString = ''
    if (hours < 10) timeString += '0'
    timeString += hours + ':'
    if (minutes < 10) timeString += '0'
    timeString += minutes
    return timeString
}

const rideDifficulty = [
    {},
    { title: "#easy", color: "#589D6F" },
    { title: "#medium", color: "#1d53f5" },
    { title: "#hard", color: "#fa0f0f" }
]

const rideTypes = [
    "", "#coffeeride", "#networking", "#training", "#seeing", "#travel",
    "#leisure", "#sport"
]

const renderItem = (item, onPress, onLongPress, uc, tc) => {
    let award
    if (item.author_rides > 10
        && item.author_rides <= 50) award = <Medal width={13} height={14} fill={"#CD7F32"} />
    if (item.author_rides >= 51
        && item.author_rides <= 100) award = <Medal width={13} height={14} fill={"#C0C0C0"} />
    if (item.author_rides >= 101) award = <Medal width={13} height={14} fill={"#D4AF37"} />
    return <TouchableNativeFeedback
        onPress={() => { onPress() }}
        onLongPress={() => { onLongPress() }}
        background={TouchableNativeFeedback.Ripple('#707070', true)}>
        <View style={styles.item}>
            <Image
                style={styles.rideRoutePic}
                source={{ uri: item.mapImg }}
            />
            <View style={styles.details}>
                <View style={styles.itemLeft}>
                    <Text style={styles.text}>
                        <CalendarIcon fill="#fff" style={styles.icon} />
                        {' '}{`${months[new Date(item.date).getMonth()]} ${new Date(item.date).getDate()} `}
                        {weekDays[new Date(item.date).getDay()]}
                        {' '}{`${getTime(tc.getHour(new Date(item.date).getHours()), new Date(item.date).getMinutes())}`
                            + ` ${tc.getDayPart()}`}
                    </Text>
                    <Text style={styles.text}>
                        <DistanceIcon fill="#fff" style={styles.icon} />
                        {' '}{uc.convert("distance", item.distance)} {uc.getUnitTitle("distance")}
                    </Text>
                    <Text style={styles.text}>
                        <SpeedIcon fill="#fff" style={styles.icon} />
                        {' '}{uc.convert("speed", item.avg_speed)} {uc.getUnitTitle("speed")}
                    </Text>
                </View>
                <View style={styles.itemMiddle}>

                </View>
                <View style={styles.itemRight}>
                    <Text style={styles.text}>
                        {i18n.t(item.bike_type)}
                    </Text>
                    <Text style={[styles.text, { color: rideDifficulty[item.difficulty]?.color }]}>
                        {rideDifficulty[item.difficulty]?.title}
                    </Text>
                    <View style={{ width: 100 }}>
                        <TextTicker
                            style={{ fontSize: 16, color: "#fff" }}
                            duration={7000}
                            loop
                            bounce
                            repeatSpacer={100}
                            marqueeDelay={1000}
                        >
                            {item.ride_type?.map(rt => `${rideTypes[rt]} `)}
                        </TextTicker>
                    </View>
                </View>
            </View>
            <View style={styles.rideTitleView}>
                <View style={{
                    backgroundColor: "#2C2C2C", position: "absolute",
                    width: "100%", height: "100%", opacity: 0.7,
                    borderTopStartRadius: 10, borderTopEndRadius: 10
                }}></View>
                <Text style={styles.rideTitleText}>
                    {item.title.substring(0, 35)}{item.title.length > 35 ? '...' : ''}
                </Text>
                <View style={styles.participantsView}>
                    <ParticipantsIcon fill="#fff" style={{ width: 23, height: 23 }} />
                    <Text style={styles.participantsText}>
                        {item.participants}
                    </Text>
                </View>
            </View>
            <View style={styles.rideAuthorView}>
                <View style={{
                    backgroundColor: item.highlight ? "#2d5239" : "#2C2C2C", position: "absolute",
                    width: "110%", height: "100%", opacity: item.highlight ? 0.8 : 0.5,
                    borderTopEndRadius: 25
                }}></View>
                <Text style={styles.rideAuthorText}>
                    {
                        item.author ?
                            `${item.author.substring(0, 26)}${item.author.length > 26 ? '...' : ''}`
                            : null
                    }
                </Text>
                {award}
            </View>
            <View style={styles.viewsView}>
                <View style={{
                    backgroundColor: "#2C2C2C", position: "absolute",
                    width: "100%", height: "100%", opacity: 0.5,
                    borderTopStartRadius: 25
                }}></View>
                <Text style={[styles.rideAuthorText, { paddingLeft: 10, paddingRight: 5 }]}>
                    {`${i18n.t("seenBy")} ${item.views}`}
                </Text>
            </View>
        </View >
    </TouchableNativeFeedback >
}

const ListEmptyComponent = () => (
    <View style={{ marginVertical: "40%", marginHorizontal: 10, alignItems: "center" }}>
        <Bicycler style={{ width: 100, height: 152 }} />
        <Text style={{
            textAlign: 'center', textAlignVertical: "center", opacity: 0.5,
            color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
        }}>{i18n.t("noRidesFound")}</Text>
    </View>
)

export class RideList extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.handleJoinRide = this.handleJoinRide.bind(this)
        this.state = { rides: [], refreshing: false }
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.tc = await new TimeConverter.init()
        this.setState({ rides: this.props.rides, refreshing: false })
    }

    componentDidUpdate() {
        if (this.props.rides != this.state.rides) {
            this.setState({ rides: this.props.rides, refreshing: false })
        } else if (this.props.refreshing != this.state.refreshing) {
            this.setState({ refreshing: this.props.refreshing })
        }
    }

    handleJoinRide(rideId) {
        let rides = this.state.rides
        const index = rides.findIndex(r => r.id == rideId)
        if (rides[index].member == undefined) {
            joinRide(rides[index].id)
                .then(() => {
                    rides[index].member = true
                    rides[index].participants = parseInt(rides[index].participants) + 1
                    this.setState({ rides: rides })
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        } else {
            leaveRide(rides[index].id)
                .then(() => {
                    delete rides[index].member
                    rides[index].participants = parseInt(rides[index].participants) - 1
                    this.setState({ rides: rides })
                })
                .catch(err => {
                    console.log(err)
                    if (err.code == "ridePast") {
                        Alert.alert(i18n.t("error"), err.message)
                    }
                })
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <FlatList
                    style={styles.flatList}
                    data={this.state.rides}
                    onRefresh={() => {
                        this.setState({ refreshing: true })
                        this.props.onRefresh()
                    }}
                    refreshing={this.state.refreshing}
                    renderItem={({ item }) => renderItem(
                        item,
                        () => {
                            amp.track('HOME_RIDE_CARD_CLICKED')
                            this.navigation.navigate(
                                this.props.rideScreen,
                                {
                                    rideId: item.id,
                                    parentScreen: this.props.parentScreen
                                })
                        },
                        () => { },
                        this.uc, this.tc
                    )}
                    ListEmptyComponent={<ListEmptyComponent />}
                    keyExtractor={item => item.id}
                    onEndReached={() => this.props.onEndReached()}
                    onEndReachedThreshold={this.props.onEndReachedThreshold}
                />
            </View>
        );
    }
}

export class MyRideListWHeader extends RideList {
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
        if (this.state.rideToManage.participants <= 1) {
            deleteRide(this.state.rideToManage.id)
                .then(() => {
                    let newRideList = this.state.rides
                        .filter(ride => ride.id !== this.state.rideToManage.id)
                    this.props.onDelRide(newRideList)
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        } else {
            Alert.alert(i18n.t("info"), i18n.t("rideWithParticipantsDeleteInfo"))
        }
    }

    render() {
        return (
            <View style={[styles.container, { paddingTop: 0 }]}>
                <FlatList
                    ListHeaderComponent={
                        <View>
                            <Header title={this.props.title} navigation={this.navigation}
                                icon={this.props.icon} passToPrevious={{ rideEdited: this.props.rideListUpd }} />
                            <View style={styles.toggleSwitchView}>
                                <ToggleSwitch isEnabled={this.props.pastRides}
                                    changeState={() => this.props.onPastRidesToggle()}
                                    title={`${i18n.t("showCompletedRides")}`} />
                            </View>
                        </View>
                    }
                    style={styles.flatList}
                    data={this.state.rides}
                    renderItem={({ item }) => renderItem(item, () => {
                        this.navigation.navigate('Ride', { rideId: item.id, parentScreen: this.props.parentScreen })
                    },
                        () => {
                            this.setState({
                                rideManageModalVisible: true,
                                rideToManage: { id: item.id, participants: item.participants }
                            })
                        },
                        this.uc, this.tc
                    )}
                    keyExtractor={item => item.id}
                    onEndReached={() => this.props.onEndReached()}
                    onEndReachedThreshold={this.props.onEndReachedThreshold}
                />
                <ManageRideModal
                    visible={this.state.rideManageModalVisible}
                    onCopy={() => {
                        this.navigation.navigate('NewRide', { copyRideId: this.state.rideToManage.id })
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
        height: '100%',
        width: '100%',
    },

    flatList: {
        height: '100%',
        width: '100%',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    item: {
        flexDirection: "column",
        backgroundColor: '#2C2C2C',
        borderRadius: 10,
        marginVertical: 5,
        marginHorizontal: 10,
        height: 264,
        elevation: 2
    },

    rideRoutePic: {
        height: 170,
        width: '100%',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
    },

    details: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        height: 94
    },

    itemLeft: {
        marginLeft: 23,
        width: "60%"
    },

    itemMiddle: {
    },

    itemRight: {

    },

    text: {
        fontSize: 16,
        color: '#fff'
    },

    joinBtnView: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 78,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1
    },

    rideTitleView: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        alignItems: 'center',
        zIndex: 3,
        height: 35,
        flexDirection: "row"
    },

    rideTitleText: {
        fontSize: 18,
        color: '#fff',
        paddingHorizontal: 20
    },

    participantsView: {
        position: "absolute",
        right: 15,
        flexDirection: "row"
    },

    participantsText: {
        color: '#fff',
        fontSize: 18,
        textAlign: "right"
    },

    viewsView: {
        flexDirection: "row",
        position: 'absolute',
        right: 0,
        bottom: 94,
        zIndex: 3,
    },

    rideAuthorView: {
        flexDirection: "row",
        position: 'absolute',
        left: 0,
        bottom: 94,
        zIndex: 3,
    },

    rideAuthorText: {
        fontSize: 11,
        color: '#fff',
        paddingLeft: 5,
    },

    icon: {
        height: 12,
        width: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },

    bikeTypeIcon: {
        height: 35,
        width: 35,
        alignItems: 'center',
        justifyContent: 'center',
    },

    toggleSwitchView: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        backgroundColor: Appr.getColorScheme() === "light" ? "#E6E6E6" : "#2A2A2A",
    },
});