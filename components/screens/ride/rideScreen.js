import React from 'react'
import {
    StyleSheet, View, FlatList, Text, TouchableNativeFeedback,
    Image, BackHandler, Linking, Dimensions,
    Appearance as Appr, Share, Platform, Alert, ScrollView
} from 'react-native'
import * as Clipboard from 'expo-clipboard';
import * as Location from 'expo-location'
import Header from '../../headers/smallHeader';
import SendIcon from '../../../icons/send'
import i18n from "../../../i18n"
import { getRide, getRideParticipants, joinRide, leaveRide, deleteRide }
    from "../../../api/ridesApi"
import Button from '../../buttons/button'
import DistanceIcon from "../../../icons/distance"
import SpeedIcon from "../../../icons/speed"
import BikeIcon from "../../../icons/bikeMinimalistic"
import DurationIcon from "../../../icons/duration"
import PointIcon from "../../../icons/point"
import ParticipantsIcon from "../../../icons/participants"
import ParticipantListItem from '../../rides/rideParticipantList'
import FlashMessage, { showMessage } from "react-native-flash-message"
import { deepEqual } from '../../../utils/objectComparison'
import UnitConverter from '../../../utils/UnitConverter'
import TimeConverter from '../../../utils/TimeConverter'
import * as FileSystem from 'expo-file-system'
import * as SecureStore from 'expo-secure-store'
import Constants from "expo-constants"
import * as Sharing from "expo-sharing"
import { BASE_URL } from '@env'
import jwtDecode from "jwt-decode"
import amp from '../../../utils/analyticsAmplitude'
import TextTicker from 'react-native-text-ticker'

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")]

const weekDays = [i18n.t("sun"), i18n.t("mon"), i18n.t("tue"), i18n.t("wed"),
i18n.t("thu"), i18n.t("fri"), i18n.t("sat")]

const groupType = {
    M: i18n.t("man"),
    W: i18n.t("woman"),
    A: i18n.t("all")
}

const rideType = [
    "#coffeeride",
    "#networking",
    "#tourism",
    "#sporty",
    "#seeing",
    "#challenge",
]

const getTime = (hours, minutes) => {
    let timeString = ''
    if (hours < 10) timeString += '0'
    timeString += hours + ':'
    if (minutes < 10) timeString += '0'
    timeString += minutes
    return timeString
}

const Difficulty = ({ difficulty }) => {
    if (difficulty > 0) {
        const level = [
            { text: "#easy", color: "#589D6F" },
            { text: "#medium", color: "#1d53f5" },
            { text: "#hard", color: "#fa0f0f" }
        ]
        return <Text style={{ fontSize: 16, color: level[difficulty - 1].color }}>
            {level[difficulty - 1].text}
        </Text>
    } else {
        return null
    }
}

const renderItems = (context, navigation, ride, uc, tc, permissions) => {
    let items = [
        {
            id: '1', component: <View
                style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                <Text style={styles.optionTitle}>
                    {
                        ride.title.length > 0 ? ride.title
                            : i18n.t("unnamedRide")
                    }
                </Text>
                <Text style={styles.optionValue}></Text>
            </View>
        },
        {
            id: '2', component: <TouchableNativeFeedback
                onPress={() => {
                    navigation.navigate('RideComments', { rideId: ride.id })
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t('discussion')}</Text>
                    <Text style={styles.optionValue}>
                        <SendIcon style={styles.chatIcon} fill={"#589F6F"} />
                    </Text>
                </View>
            </TouchableNativeFeedback>
        },
        {
            id: '3', component: <TouchableNativeFeedback
                onPress={() => {
                    navigation.navigate("Map", {
                        start_lat: ride.start_lat,
                        start_lng: ride.start_lon,
                        trackpoints: ride.trackpoints,
                        readOnly: true,
                        screen: "Ride",
                    })
                }}
                onLongPress={() => {
                    ride.start_lat !== null && ride.start_lon !== null ?
                        [Clipboard.setString(`${ride.start_lat},${ride.start_lon}`),
                        showMessage({ message: i18n.t("cpToClipboard"), type: "info" })]
                        : ''
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                    <Text style={styles.optionValue}>
                        {ride.start_lat !== null ? `${ride.start_lat} | ${ride.start_lon}` : ''}
                        {" >"}
                    </Text>
                </View>
            </TouchableNativeFeedback>

        },
        {
            id: '4', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                <Text style={styles.optionValue}>
                    {`${uc.convert("speed", ride.avg_speed)} ${uc.getUnitTitle("speed")}`}
                </Text>
            </View>
        },
        {
            id: '5', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                <Text style={styles.optionValue}>
                    {`${uc.convert("distance", ride.distance)} ${uc.getUnitTitle("distance")}`}
                </Text>
            </View>
        },
        {
            id: '6', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("duration")}</Text>
                <Text style={styles.optionValue}>{`${(ride.duration / 60).toFixed(1)} h`}</Text>
            </View>
        },
        {
            id: '7', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>Watts/kg</Text>
                <Text style={styles.optionValue}>
                    {
                        ride.watts_kg == null ? '-' : ride.watts_kg / 10
                    }
                </Text>
            </View>
        },
        {
            id: '8', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("groupType")}</Text>
                <Text style={styles.optionValue}>
                    {groupType[ride.group_type]}
                </Text>
            </View>
        },
        {
            id: '9', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("prefBikeType")}</Text>
                <Text style={styles.optionValue}>{i18n.t(ride.bike_type)}</Text>
            </View>
        },
        {
            id: '10', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                <Text style={styles.optionValue}>
                    {`${months[new Date(ride.date).getMonth()]} ${new Date(ride.date).getDate()}`}
                </Text>
            </View>
        },
        {
            id: '11', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("startTime")}</Text>
                <Text style={styles.optionValue}>
                    {`${getTime(tc.getHour(new Date(ride.date).getHours()), new Date(ride.date).getMinutes())}`
                        + ` ${tc.getDayPart()}`}
                </Text>
            </View>
        },
        {
            id: '12', component: <TouchableNativeFeedback
                onPress={() => {
                    navigation.navigate("Account", { userid: ride.user_id })
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t('author')}</Text>
                    <Text style={styles.optionValue}>{`${ride.author} >`}</Text>
                </View>
            </TouchableNativeFeedback>
        },
        {
            id: '13', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                <Text style={styles.optionValue}>
                    {`${uc.convert("distance", ride.from_me)} ${uc.getUnitTitle("distance")}`}
                </Text>
            </View>
        },
        {
            id: '14', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t("comments")}</Text>
                <Text style={styles.optionValue}></Text>
            </View>
        },
        {
            id: '15', component: <View
                style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                <Text style={styles.optionTitle}>
                    {ride.comment}
                </Text>
                <Text style={styles.optionValue}></Text>
            </View>
        },
        {
            id: '16', component: <TouchableNativeFeedback
                onPress={() => {
                    amp.track('RIDE_SHARE_CLICKED')
                    Platform.OS === "ios" ?
                        Share.share({
                            url: `${BASE_URL}share?id=${ride.id}`,
                            message: i18n.t("shareRideMessage",
                                {
                                    date: `${months[new Date(ride.date).getMonth()]}`
                                        + ` ${new Date(ride.date).getDate()}`
                                })
                        }) :
                        Share.share({ message: `${BASE_URL}share?id=${ride.id}` })
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t('share')}</Text>
                    <Text style={styles.optionValue}>{'>'}</Text>
                </View>
            </TouchableNativeFeedback>

        },
        {
            id: '17', component: <TouchableNativeFeedback
                onPress={() => {
                    context.handleGetGpx()
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("getGpx")}</Text>
                    <Text style={styles.optionValue}>{'>'}</Text>
                </View>
            </TouchableNativeFeedback>

        },
        {
            id: '18', component: <View
                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                <Text style={styles.optionTitle}>{i18n.t('participants')}</Text>
                <Text style={styles.optionValue}></Text>
            </View>
        },
        {
            id: '20', component: <View
                style={{
                    flex: 1, flexDirection: 'row', flexWrap: 'wrap',
                    width: '100%', height: "auto"
                }}>
                {
                    ride.participants.map(p => ParticipantListItem(p, navigation))
                }
            </View>
        },
    ]
    if (permissions.includes("download_ride_participants"))
        items.splice(18, 0, {
            id: '19', component: <TouchableNativeFeedback
                onPress={() => {
                    context.handleGetParticipants()
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("getParticipants")}</Text>
                    <Text style={styles.optionValue}>{'>'}</Text>
                </View>
            </TouchableNativeFeedback>

        })
    return items
}

export default class RideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.defDate = new Date()
        this.handleJLButton = this.handleJLButton.bind(this)
        this.updatePrefs = this.updatePrefs.bind(this)
        this.onBackPressed = this.onBackPressed.bind(this)
        this.handleGetGpx = this.handleGetGpx.bind(this)
        this.state = {
            ride: {
                id: '',
                bike_type: '',
                group_type: '',
                avg_speed: 0,
                distance: 0,
                from_me: 0,
                duration: '',
                watts_kg: '',
                date: '',
                time: '',
                author: '',
                title: '',
                comment: '',
                status: '',
                mapImg: '',
                participants: [],
                source: "",
                source_url: "",
                trackpoints: [],
                start_lat: null,
                start_lon: null,
                editable: false
            },
            jLBtnTitle: '',
            isExportRideParticipantsVisible: false,
            rideEdited: false,
            rideLoaded: false
        }
    }

    updatePrefs(items) {
        let newState = this.state.ride
        for (let key in items) {
            newState[key] = items[key]
        }
        this.setState({ ride: newState })
    }

    onBackPressed() {
        if (this.state.rideEdited) {
            this.navigation.navigate(this.state.parentScreen, { rideEdited: true })
        } else {
            this.navigation.goBack()
        }
        return true
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.tc = await new TimeConverter.init()
        await this.loadRide()
        this.setState({ parentScreen: this.props.route.params.parentScreen })
        BackHandler.addEventListener('hardwareBackPress', this.onBackPressed)
        const accessToken = await SecureStore.getItemAsync("accessToken")
        this.setState({ permissions: jwtDecode(accessToken).permissions })
    }

    componentDidUpdate() {
        if (this.props.route.params.rideEdited) {
            this.props.route.params.rideEdited = false
            this.setState({ rideEdited: true })
            this.loadRide()
        }
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackPressed);
    }

    async loadRide() {
        this.setState({ rideLoaded: false })
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
            })
        getRide({ coords: coords, id: this.props.route.params.rideId })
            .then(res => {
                if (!deepEqual(res, this.state.ride)) {
                    this.setState({
                        ride: res,
                        jLBtnTitle: res.status !== 'n' ? i18n.t("leaveRide") : i18n.t("joinRide"),
                        rideLoaded: true
                    })
                }
            })
            .catch(err => {
                console.log(err)
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    handleJLButton() {
        if (this.state.ride.status !== 'p') {
            joinRide(this.state.ride.id)
                .then(() => {
                    let participants = this.state.ride.participants
                    participants.push({})
                    this.setState({ jLBtnTitle: i18n.t("leaveRide") })
                    this.updatePrefs({ status: 'p' })
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        } else {
            leaveRide(this.state.ride.id)
                .then(() => {
                    this.navigation.navigate(this.state.parentScreen, { rideEdited: true })
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        }
    }

    async handleGetGpx() {
        let token = await SecureStore.getItemAsync('accessToken')
        const fileTitle = this.state.ride.title.length > 0 ?
            this.state.ride.title.replace(/[^a-zA-Z0-9]/g, '_')
            : "untitled_ride"
        const fileUri = `${FileSystem.documentDirectory}${fileTitle}.gpx`
        const downloadResumable = FileSystem.createDownloadResumable(
            BASE_URL + "rides/gpx?id="
            + this.state.ride.id,
            fileUri,
            {
                headers: {
                    token: token,
                    clientVersion: Constants.manifest.version
                }
            },
            () => { }
        )

        const downloadedFile = await downloadResumable.downloadAsync()
        if (downloadedFile.status == 200) {
            const shareResult = await Sharing.shareAsync(downloadedFile.uri, {
                uti: "public.item",
                mimeType: "application/gpx+xml"
            })
            FileSystem.deleteAsync(downloadedFile.uri, { idempotent: true })
        } else {
            Alert.alert(i18n.t("error"), i18n.t("downloadErr"))
        }
    }

    handleGetParticipants() {
        getRideParticipants({ id: this.props.route.params.rideId })
            .then(async res => {
                let csv = "Name;Surname;Email;Phone\n"
                res.forEach(p => {
                    csv += `${p.name};${p.surname};${p.email};${p.phone}\n`
                })
                let fileUri = FileSystem.documentDirectory + "participants.csv";
                await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
                const shareResult = await Sharing.shareAsync(fileUri, {
                    uti: "public.item",
                    mimeType: "text/csv"
                })
                FileSystem.deleteAsync(fileUri, { idempotent: true })
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    handleRideDelete() {
        if (this.state.ride.participants.length <= 1) {
            deleteRide(this.state.ride.id)
                .then(() => {
                    this.navigation.navigate("Home", { rideEdited: true })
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
        if (this.state.rideLoaded) {
            let options = []
            if (this.state.ride.editable) {
                options.push(
                    <Button
                        style={[
                            {
                                elevation: 0, borderRadius: 0, borderTopLeftRadius: 10,
                                borderTopRightRadius: 10, backgroundColor: "#f1f1f1"
                            }
                        ]}
                        textStyle={{ color: "#000" }}
                        onPress={() => { this.navigation.navigate('EditRide', { rideId: this.state.ride.id }) }}
                        title={i18n.t('edit')} />,
                    <Button
                        style={[
                            { borderRadius: 10, elevation: 0, backgroundColor: "#fff" }
                        ]}
                        textStyle={{ color: "#000" }}
                        onPress={() => this.handleRideDelete()}
                        title={i18n.t('delete')} />
                )
            }
            if (this.state.ride.editable
                && this.state.ride.participants.length == 1) {
            } else if (this.state.ride.status == 'p') {
                options.push(
                    <Button
                        style={[
                            {
                                elevation: 0, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
                                backgroundColor: "#f1f1f1", borderRadius: 0
                            }
                        ]}
                        textStyle={{ color: "#000" }}
                        title={i18n.t("leaveRide")}
                        onPress={() => this.handleJLButton()} />
                )
            }
            return <View style={styles.container}>
                <Header onBack={() => this.navigation.goBack()}
                    title={this.state.ride.title}
                    options={
                        options.length > 0 ? <View>{options.map(o => o)}</View> : null
                    }
                />
                <View style={styles.contentContainer}>
                    <TouchableNativeFeedback
                        onPress={() => {
                            if (this.state.ride.source === "gpx") {
                                this.navigation.navigate("Map", {
                                    start_lat: this.state.ride.start_lat,
                                    start_lng: this.state.ride.start_lon,
                                    trackpoints: this.state.ride.trackpoints,
                                    readOnly: true,
                                    screen: "Ride",
                                })
                            } else if (this.state.ride.source === "strava") {
                                Linking.openURL(this.state.ride.source_url)
                            } else if (this.state.ride.source === "free") {
                                this.navigation.navigate("Map", {
                                    start_lat: this.state.ride.start_lat,
                                    start_lng: this.state.ride.start_lon,
                                    screen: "Ride",
                                    readOnly: true
                                })
                            }
                        }}
                    >
                        <View style={[
                            { width: "100%", height: "20%", minHeight: 130 },
                            styles.shadow
                        ]}>
                            <Image
                                source={{ uri: this.state.ride.mapImg }}
                                style={{
                                    flex: 1, resizeMode: 'cover', justifyContent: 'center',
                                    alignItems: 'center', width: "100%", height: "20%",
                                    minHeight: 130
                                }}>
                            </Image>
                        </View>
                    </TouchableNativeFeedback>
                    <View style={styles.belowMapContainer}>
                        <Text style={styles.dateText}>
                            {`${months[new Date(this.state.ride.date).getMonth()]}`
                                + ` ${new Date(this.state.ride.date).getDate()} `}
                            {weekDays[new Date(this.state.ride.date).getDay()]}
                            {` ${getTime(this.tc.getHour(new Date(this.state.ride.date).getHours()),
                                new Date(this.state.ride.date).getMinutes())}`
                                + ` ${this.tc.getDayPart()}`}

                        </Text>
                        <TouchableNativeFeedback
                            onPress={async () => {
                                this.state.ride.start_lat !== null && this.state.ride.start_lon !== null ?
                                    [await Clipboard.setStringAsync(`${this.state.ride.start_lat},${this.state.ride.start_lon}`),
                                    showMessage({ message: i18n.t("cpToClipboard"), type: "info" })]
                                    : ''
                            }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View>
                                <PointIcon fill={"#000"} height={25} width={25} />
                            </View>
                        </TouchableNativeFeedback>
                    </View>
                    <View style={[styles.shadowedContainer, { paddingHorizontal: 25 }]}>
                        <View style={{ flexDirection: "row" }}>
                            <View style={styles.paramTextContainer}>
                                <DistanceIcon fill={"#000"} height={25} width={25} />
                                <Text style={styles.paramText}>
                                    {`${this.uc.convert("distance", this.state.ride.distance)}`
                                        + ` ${this.uc.getUnitTitle("distance")}`}</Text>
                            </View>
                            <View style={styles.paramTextContainer}>
                                <BikeIcon fill={"#000"} height={25} width={25} />
                                <Text style={styles.paramText}>
                                    {i18n.t(this.state.ride.bike_type)}
                                </Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: "row" }}>
                            <View style={styles.paramTextContainer}>
                                <SpeedIcon fill={"#000"} height={25} width={25} />
                                <Text style={styles.paramText}>
                                    {`${this.uc.convert("speed", this.state.ride.avg_speed)}`
                                        + ` ${this.uc.getUnitTitle("speed")}`}</Text>
                            </View>
                            <View style={styles.paramTextContainer}>
                                <DurationIcon fill={"#000"} height={20} width={20} />
                                <Text style={styles.paramText}>
                                    {`${(this.state.ride.duration / 60).toFixed(1)} h`}
                                </Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: "row" }}>
                            <View style={[styles.paramTextContainer, { width: "100%" }]}>
                                <TextTicker
                                    style={{ fontSize: 16 }}
                                    duration={7000}
                                    loop
                                    bounce
                                    repeatSpacer={100}
                                    marqueeDelay={1000}
                                >
                                    <Difficulty difficulty={this.state.ride.difficulty} />
                                    {' '}
                                    {this.state.ride.ride_type?.map(rt => `${rideType[rt - 1]} `)}
                                </TextTicker>
                            </View>
                        </View>
                        {
                            this.state.ride.comment.length > 0 ?
                                <View style={{ flexDirection: "row" }}>
                                    <ScrollView style={styles.rideDescriptionView}>
                                        <Text style={styles.rideDescription}>
                                            {this.state.ride.comment}
                                        </Text>
                                    </ScrollView>
                                </View>
                                : null
                        }

                    </View>
                    <View style={[styles.shadowedContainer, styles.authorView]}>
                        <TouchableNativeFeedback
                            onPress={() => {
                                this.navigation.navigate("Account", { userid: this.state.ride.user_id })
                            }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={styles.authorViewLeft}>
                                <Text style={{
                                    textDecorationLine: "underline",
                                    fontSize: 18
                                }}>
                                    {`${this.state.ride.author}`}
                                </Text>
                            </View>
                        </TouchableNativeFeedback>
                        <TouchableNativeFeedback
                            onPress={() => {
                                this.navigation.navigate("RideParticpants", { rideId: this.state.ride.id })
                            }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={styles.authorViewRight}>
                                <ParticipantsIcon fill="#000" style={{ width: 23, height: 23 }} />
                                <Text style={{
                                    textDecorationLine: "underline",
                                    fontSize: 18,
                                    marginStart: 5
                                }}>
                                    {this.state.ride.participants.length}
                                </Text>
                            </View>
                        </TouchableNativeFeedback>
                    </View>
                    <View style={styles.btnView}>
                        <Button
                            title={i18n.t('discussion')}
                            onPress={() => {
                                this.navigation.navigate(
                                    'RideComments',
                                    { rideId: this.state.ride.id }
                                )
                            }}
                            style={styles.leftButton}
                            textStyle={{ color: "#589D6F", fontWeight: "bold" }}
                        />
                        {
                            this.state.ride.status == 'p' ?
                                <Button
                                    title={i18n.t("share")}
                                    onPress={() => {
                                        amp.track('RIDE_SHARE_CLICKED')
                                        Platform.OS === "ios" ?
                                            Share.share({
                                                url: `${BASE_URL}share?id=${this.state.ride.id}`,
                                                message: i18n.t("shareRideMessage",
                                                    {
                                                        date: `${months[new Date(this.state.ride.date).getMonth()]}`
                                                            + ` ${new Date(this.state.ride.date).getDate()}`
                                                    })
                                            }) :
                                            Share.share({ message: `${BASE_URL}share?id=${this.state.ride.id}` })
                                    }}
                                    style={styles.rightButton}
                                />
                                :
                                <Button
                                    style={styles.rightButton}
                                    title={i18n.t("joinRide")}
                                    onPress={() => this.handleJLButton()} />
                        }
                    </View>
                </View>
                <FlashMessage style={styles.flashMessage} />
            </View>
        } else {
            return <View style={styles.container}></View>
        }
    }
}

/*

<View style={styles.buttonContainer}>
                    <Button onPress={this.handleJLButton} title={this.state.jLBtnTitle} />
                    {
                        this.state.ride.editable ?
                            <Button
                                style={{ marginLeft: 10 }}
                                onPress={() => { this.navigation.navigate('EditRide', { rideId: this.state.ride.id }) }}
                                title={i18n.t('edit')} />
                            : null
                    }
                </View>

*/

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    contentContainer: {
        height: "100%",
        paddingTop: 20,
        alignItems: "center",
        marginHorizontal: 20,
        zIndex: 0
    },

    belowMapContainer: {
        flexDirection: "row",
        paddingVertical: 15,
        alignItems: "center",
        justifyContent: "center"
    },

    dateText: {
        fontSize: 18,
        textAlign: "center",
        marginEnd: 10
    },

    shadowedContainer: {
        width: "100%",
        alignItems: "center",
        padding: 10,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 8,
        shadowOpacity: 0.3,
        backgroundColor: "#fff",
        borderRadius: 15,
        elevation: 3
    },

    shadow: {
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 3,
        shadowOpacity: 0.3,
        backgroundColor: "#fff",
        elevation: 1
    },

    authorView: {
        position: "absolute",
        flexDirection: "row",
        height: 50,
        width: "100%",
        bottom: "27%"
    },

    authorViewLeft: {
        flexDirection: "row",
        position: "absolute",
        left: 30
    },

    authorViewRight: {
        flexDirection: "row",
        position: "absolute",
        right: 30
    },

    btnView: {
        position: "absolute",
        width: "100%",
        height: 50,
        bottom: "17%",
        flexDirection: "row",
        justifyContent: "center"
    },

    leftButton: {
        width: "40%",
        backgroundColor: "#fff",
        borderColor: "#589D6F",
        borderWidth: 1,
        marginEnd: "10%"
    },

    rightButton: {
        width: "40%",
    },

    paramTextContainer: {
        flexDirection: "row",
        width: "50%",
        paddingVertical: 5,
        paddingStart: 0
    },

    paramText: {
        fontSize: 18,
        marginStart: 10
    },

    rideDescriptionView: {
        flexGrow: 0,
        width: "100%",
        maxHeight: Dimensions.get('window').height * 0.45 - 205
    },

    rideDescription: {
        fontSize: 16
    },

    buttonContainer: {
        flexDirection: 'row',
    },

    flashMessage: {
        backgroundColor: "#333333"
    }
});