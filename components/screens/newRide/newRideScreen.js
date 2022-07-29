import React from 'react';
import {
    StyleSheet, View, FlatList, Text, TextInput, KeyboardAvoidingView,
    TouchableNativeFeedback, TouchableWithoutFeedback, Alert, Keyboard, Appearance as Appr,
    Dimensions
} from 'react-native';
import Slider from '../../sliders/slider';
import Header from '../../headers/smallHeader';
import TextInputModal from '../../modals/textInputModal';
import DatePicker from '../../datePicker';
import i18n from "../../../i18n";
import { getMyStravaRide, postRide, getRide } from '../../../api/ridesApi';
import * as Location from 'expo-location';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import XMLParser from 'react-xml-parser';
import haversine from '../../../utils/haversine';
import RideSourceModal from '../../modals/newRide/rideSourceModal';
import SelectionListModal from '../../modals/newRide/selectionListModal';
import RideDistanceModal from '../../modals/newRide/rideDistanceModal';
import ConfirmationModal from '../../modals/confirmationModal';
import ShareRideModal from '../../modals/newRide/shareRideModal'
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountingTextInput from '../../countingTextInput';
import UnitConverter from '../../../utils/UnitConverter';
import TimeConverter from '../../../utils/TimeConverter';
import amp from '../../../utils/analyticsAmplitude';
import MapIcon from "../../../icons/map"
import ArrowIcon from "../../../icons/arrowDown"
import PointIcon from "../../../icons/point"
import DistanceIcon from "../../../icons/distance"
import ClockIcon from "../../../icons/clock"
import DurationIcon from "../../../icons/duration"
import CalendarIcon from "../../../icons/calendar"
import SpeedIcon from "../../../icons/speed"
import BikeIcon from "../../../icons/bikeMinimalistic"
import Button from "../../buttons/button"
import EditIcon from "../../../icons/edit"
import CommentsIcon from "../../../icons/comments"
import ParticpantsIcon from "../../../icons/participants"
import * as Device from 'expo-device';

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")]

const rideTypes = {
    coffeeRide: 1,
    networking: 2,
    training: 3,
    seeing: 4,
    travel: 5,
    leisure: 6,
    sport: 7,
}

const sourceTitle = {
    strava: "Strava",
    gpx: "GPX",
    free: i18n.t("freeRide")
}

let textInputRef = null

const SpeedBtn = ({ speed, onPress, selected }) => {
    let color = ""
    if (speed < 22) color = "#589D6F"
    else if (speed < 31) color = "#1d53f5"
    else color = "#fa0f0f"
    return <Button
        onPress={() => { onPress() }}
        title={speed}
        style={{
            backgroundColor: selected ? color : "#fff",
            borderColor: color,
            borderWidth: selected ? 3 : 1,
            width: "20%",
            height: 35,
            marginVertical: 3,
            marginHorizontal: 8,
            elevation: 0,
            paddingVertical: 2,
            paddingHorizontal: 10
        }}
        textStyle={{ color: selected ? "#fff" : color, fontSize: 15 }}
    />
}

const BikeTypeBtn = ({ title, onPress, selected }) => (
    <Button
        onPress={() => { onPress() }}
        title={title}
        style={{
            backgroundColor: selected ? "#000" : "#fff",
            borderColor: "#000",
            borderWidth: selected ? 3 : 1,
            width: "28%",
            height: 35,
            marginVertical: 3,
            marginHorizontal: 8,
            elevation: 0,
            paddingVertical: 2,
            paddingHorizontal: 10
        }}
        textStyle={{ color: selected ? "#fff" : "#000", fontSize: 15 }}
    />
)

const ColorBtn = ({ color, title, onPress, selected }) => (
    <Button
        onPress={() => { onPress() }}
        title={title}
        style={{
            backgroundColor: selected ? color : "#fff",
            borderColor: color,
            borderWidth: selected ? 3 : 1,
            width: "auto",
            height: 35,
            marginVertical: 3,
            marginHorizontal: 4,
            elevation: 0,
            paddingVertical: 2,
            paddingHorizontal: 10
        }}
        textStyle={{ color: selected ? "#fff" : color, fontSize: 15 }}
    />
)

export default class NewRideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.keyboardDidHideListener = null
        this.handleRideDate = this.handleRideDate.bind(this)
        this.handleRideTime = this.handleRideTime.bind(this)
        this.updatePrefs = this.updatePrefs.bind(this)
        this.handlePostRide = this.handlePostRide.bind(this)
        this.handleSelectGpxFile = this.handleSelectGpxFile.bind(this)
        this.handleImportFrom = this.handleImportFrom.bind(this)
        this.autoDurationOrSpeedSet = this.autoDurationOrSpeedSet.bind(this)
        this.navigation = this.props.navigation
        this.defDate = new Date()
        this.state = {
            stravaRideId: null,
            ride: {
                bike_type: '',
                group_type: 'A',
                ride_type: [],
                difficulty: 0,
                avg_speed: '0',
                distance: '0',
                duration: '0',
                date: null,
                title: '',
                comment: '',
                start_lat: null,
                start_lon: null,
                trackpoints: [],
                source: null,
                source_url: null,
                participant_limit: "16",
                watts_kg: null,
                visibility: 'a'
            },
            changes: [],
            bikeTypes: [
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
                { label: "Gravel", value: "gravel" },
                { label: "Touring", value: "touring" },
            ],
            groupTypes: [
                { label: i18n.t("all"), value: "A" },
                { label: i18n.t("man"), value: "M" },
                { label: i18n.t("woman"), value: "W" },
            ],
            visibilityTypes: [
                { label: i18n.t("public"), value: "a" },
                { label: i18n.t("hidden"), value: "h" },
            ],
            ucInit: false,
            //UI states
            isImportFromBtnHidden: false,
            isRideSourceModalVisible: false,
            isRideDatePickerVisible: false,
            isRideTimePickerVisible: false,
            isRideShareModalVisible: false,
            page: 1
        }
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.tc = await new TimeConverter.init()
        this.setState({ ucInit: true })
        this.keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", this.handleKeyboardHide)
        let prefs = await AsyncStorage.getItem('settings')
        prefs = JSON.parse(prefs)
        this.updatePrefs({
            avg_speed: prefs.avgSpd,
            bike_type: prefs.bikeType,
            group_type: prefs.groupType,
        })

        if (this.props.route.params.copyRideId) {
            this.setState({
                isImportFromBtnHidden: true,
                isRideDatePickerVisible: true,
                routeImportStatus: 'V'
            })
            getRide({ coords: { latitude: 0, longitude: 0 }, id: this.props.route.params.copyRideId })
                .then(res => {
                    this.updatePrefs({
                        bike_type: res.bike_type,
                        group_type: res.group_type,
                        avg_speed: res.avg_speed,
                        distance: res.distance,
                        duration: res.duration,
                        title: res.title,
                        comment: res.comment,
                        start_lat: res.start_lat,
                        start_lon: res.start_lon,
                        trackpoints: res.trackpoints,
                        source: res.source,
                        source_url: res.source_url,
                        participant_limit: res.participant_limit.toString(),
                        watts_kg: res.watts_kg,
                        visibility: res.visibility
                    })
                })
                .catch(err => {
                    console.log(err)
                    Alert.alert(i18n.t("error"), err.message)
                })
        }
    }

    async componentDidUpdate() {
        if (this.props.route.params.startPoint) {
            const startPoint = this.props.route.params.startPoint
            this.updatePrefs({
                start_lat: Number.parseFloat(startPoint.lat).toFixed(5),
                start_lon: Number.parseFloat(startPoint.lng).toFixed(5)
            })
            this.props.route.params.startPoint = false
        }
        if (this.props.route.params.stravaRideId != undefined
            && this.props.route.params.stravaRideId != this.state.stravaRideId) {
            console.log(this.props.route.params.stravaRideId)
            this.setState({
                stravaRideId: this.props.route.params.stravaRideId,
                isTrackPointsAdded: true,
                routeImportStatus: i18n.t("importStatusLoading")
            })
            let { coords } = await Location.getLastKnownPositionAsync()
                .catch(err => {
                    Alert.alert(i18n.t("getLocationErr"))
                })
            getMyStravaRide({ coords: coords, id: this.props.route.params.stravaRideId })
                .then(res => {
                    const trackpoints = res.trackpoints
                    let distance = 0
                    let i = 0;
                    while (i < trackpoints.length - 4) {
                        distance += haversine(trackpoints[i], trackpoints[i + 1], trackpoints[i + 2], trackpoints[i + 3])
                        i += 2
                    }
                    this.updatePrefs({
                        title: res.name,
                        distance: parseInt(distance),
                        start_lat: trackpoints[0],
                        start_lon: trackpoints[1],
                        trackpoints: trackpoints,
                        source: "strava",
                        source_url: res.link
                    })
                    this.autoDurationOrSpeedSet('spd', this.state.ride.avg_speed)
                    this.setState({ routeImportStatus: 'V', isRideDatePickerVisible: true })
                })
                .catch(err => {
                    this.setState({ routeImportStatus: 'X' })
                    Alert.alert(err.message)
                })
        }
    }

    componentWillUnmount() {
        this.keyboardDidHideListener.remove()
    }

    updatePrefs(items) {
        let newState = this.state.ride
        let changes = this.state.changes
        for (let key in items) {
            if (!changes.includes(key))
                changes.push(key)
            if (items[key] != NaN)
                newState[key] = items[key]
        }
        this.setState({ ride: newState, changes: changes })
    }

    autoDurationOrSpeedSet(param, value) {
        switch (param) {
            case 'spd':
                if (!this.state.isDurationSetManually && this.state.ride.distance > 0 && value > 0)
                    this.updatePrefs({ duration: parseInt(((this.state.ride.distance / value * 60) + (this.state.ride.distance / value * 60) * 0.2) / 1000) })
                break;
            case 'dur':
                if (!this.state.isSpeedSetManually && this.state.ride.distance > 0 && value > 0)
                    this.updatePrefs({ avg_speed: parseInt(((this.state.ride.distance / (value / 60)) - (this.state.ride.distance / value) * 0.2) / 1000) })
                break;
        }
    }

    async handlePostRide() {
        if (!this.state.isCreateBtnClicked) {
            amp.track('POST_NEW_RIDE_CLICKED')
            this.setState({ isCreateBtnClicked: true })
            let { coords } = await Location.getLastKnownPositionAsync()
                .catch(err => {
                    Alert.alert(i18n.t("getLocationErr"))
                })
            let state = this.state.ride
            state.lat = coords.latitude
            state.lon = coords.longitude
            postRide(state)
                .then(res => {
                    this.setState({
                        newRideId: res.newRideId,
                        isRideShareModalVisible: true
                    })
                })
                .catch(err => {
                    this.setState({ isCreateBtnClicked: false })
                    if (err.code === "startTooFar") {
                        Alert.alert(i18n.t("error"), i18n.t("startTooFarErr"))
                    } else if (err.code === "mapUploadErr") {
                        Alert.alert(i18n.t("error"), i18n.t("mapUploadErr"))
                    } else {
                        console.log(err)
                        Alert.alert(i18n.t("error"), err.message)
                    }
                })
        }
    }

    handleSelectGpxFile() {
        DocumentPicker.getDocumentAsync()
            .then(({ type, uri }) => {
                if (type === "success") {
                    this.setState({
                        routeImportStatus: i18n.t("importStatusLoading"),
                        isRideSourceModalVisible: false,
                        isRideDatePickerVisible: true
                    })
                    FileSystem.readAsStringAsync(uri)
                        .then(file => {
                            const xml = new XMLParser().parseFromString(file, "text/xml")
                            let trackpoints = [], distance = 0
                            xml.getElementsByTagName("trkpt").forEach(({ attributes }) => {
                                trackpoints.push(
                                    Number.parseFloat(attributes.lat).toFixed(5),
                                    Number.parseFloat(attributes.lon).toFixed(5)
                                )
                            })
                            let i = 0;
                            while (i < trackpoints.length - 4) {
                                distance += haversine(trackpoints[i], trackpoints[i + 1], trackpoints[i + 2], trackpoints[i + 3])
                                i += 2
                            }
                            this.updatePrefs({
                                trackpoints: trackpoints,
                                start_lat: trackpoints[0],
                                start_lon: trackpoints[1],
                                distance: parseInt(distance),
                                source: "gpx"
                            })
                            this.autoDurationOrSpeedSet('spd', this.state.ride.avg_speed)
                            this.setState({ isTrackPointsAdded: true, routeImportStatus: 'V' })
                        })
                        .catch(err => {
                            console.error(err)
                            Alert.alert("Failed to import gpx.")
                            this.setState({ isTrackPointsAdded: false, routeImportStatus: 'X' })
                        })
                }
            })
            .catch(err => {
                console.error(err)
            })
    }

    async handleImportFrom(selection) {
        switch (selection) {
            case 'strava':
                this.setState({ isRideSourceModalVisible: false })
                this.navigation.navigate('MyStravaRides', {})
                break;
            case 'gpx':
                this.handleSelectGpxFile()
                break;
            case 'free':
                let { coords } = await Location.getLastKnownPositionAsync()
                    .catch(err => {
                        Alert.alert(i18n.t("getLocationErr"))
                    })
                this.setState({
                    isRideSourceModalVisible: false,
                    isRideDistSliderModalVisible: true
                })
                this.updatePrefs({
                    start_lat: coords.latitude.toFixed(5),
                    start_lon: coords.longitude.toFixed(5),
                    source: "free"
                })
                break;
        }
    }

    handleRideDate(date) {
        if (date) {
            this.setState({ isRideDatePickerVisible: false })
            this.updatePrefs({ date: date })
        } else {
            this.setState({ isRideDatePickerVisible: false })
        }
    }

    handleRideTime(date) {
        if (date) {
            this.setState({
                isRideTimePickerVisible: false,
                isRideTitleModalVisible: !this.state.isImportFromBtnHidden,
            })
            if (this.state.ride.date == null) {
                const currentDate = new Date()
                currentDate.setHours(date.getHours())
                currentDate.setMinutes(date.getMinutes())
                this.updatePrefs({ date: currentDate })
            } else {
                this.updatePrefs({ date: date })
            }
        } else {
            this.setState({ isRideTimePickerVisible: false })
        }
    }

    openMap() {
        this.navigation.navigate("Map", {
            start_lat: this.state.ride.start_lat,
            start_lng: this.state.ride.start_lon,
            screen: "NewRide",
        })
    }

    handleRideTypeSelect(type) {
        let rideTypesState = this.state.ride.ride_type
        if (!rideTypesState.includes(rideTypes[type])) {
            if (rideTypesState.length >= 3) {
                rideTypesState.shift()
            }
            rideTypesState.push(rideTypes[type])
        } else {
            rideTypesState = rideTypesState.filter(rt => rt != rideTypes[type])
        }
        this.updatePrefs({ ride_type: rideTypesState })
    }

    handleBackClick() {
        if (this.state.page == 1) {
            this.navigation.goBack()
        } else {
            this.setState({ page: 1 })
        }
    }

    render() {
        const rideDate = new Date(this.state.ride.date == null ? this.defDate : this.state.ride.date);
        const rideTime = new Date(this.state.ride.date).toLocaleTimeString().split(':');
        if (this.state.ucInit) {
            if (this.state.page == 1) {
                return <TouchableWithoutFeedback
                    onPress={() => {
                        textInputRef.blur()
                        Keyboard.dismiss()
                    }}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                        style={styles.container}>
                        <Header onBack={() => this.handleBackClick()}
                            title={i18n.t("newRideTitle")} />
                        <View style={styles.inputsView}>
                            <TouchableNativeFeedback onPress={() => {
                                if (!this.state.isImportFromBtnHidden)
                                    this.setState({ isRideSourceModalVisible: true })
                            }}>
                                <View style={[
                                    styles.inputContainer,
                                    { marginTop: Dimensions.get('window').height * 0.2 - 120 }
                                ]}>
                                    <MapIcon fill={"#000"} height={25} width={25} />
                                    <TextInput style={[styles.text]}
                                        value={
                                            this.state.ride.source != null ?
                                                sourceTitle[this.state.ride.source]
                                                :
                                                i18n.t("selectRoute")
                                        }
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                    {
                                        !this.state.isImportFromBtnHidden ?
                                            <ArrowIcon
                                                fill={"#000"}
                                                height={25}
                                                width={25}
                                                style={{
                                                    marginTop: 2,
                                                    transform: [{ rotate: "-90deg" }]
                                                }} /> : null
                                    }
                                </View>
                            </TouchableNativeFeedback>
                            <TouchableNativeFeedback onPress={() => this.openMap()}>
                                <View style={styles.inputContainer}>
                                    <PointIcon fill={"#000"} height={25} width={25} />
                                    <TextInput style={[styles.text]}
                                        editable={false}
                                        pointerEvents="none"
                                        value={i18n.t("startPlace")}
                                    />
                                    <ArrowIcon
                                        fill={"#000"}
                                        height={25}
                                        width={25}
                                        style={{
                                            marginTop: 2,
                                            transform: [{ rotate: "-90deg" }]
                                        }} />
                                </View>
                            </TouchableNativeFeedback>
                            <View style={{ flexDirection: "row" }}>
                                <View style={[
                                    styles.inputContainer,
                                    { width: "49%", marginRight: 6 }]}>
                                    <DistanceIcon fill={"#000"} height={25} width={25} />
                                    <Text style={[styles.text, { width: "47%", marginTop: 4 }]}>
                                        {i18n.t("distance")}
                                    </Text>
                                    <TextInput style={[styles.value, { width: "100%" }]}
                                        ref={(ref) => textInputRef = ref}
                                        keyboardType={"numeric"}
                                        textAlign={"right"}
                                        onChangeText={(text) => { this.setState({ tmp: text * 1000 }) }}
                                        onBlur={() => { this.updatePrefs({ distance: this.state.tmp }); textInputRef.clear() }}
                                        placeholder={`${this.uc.convert("distance", this.state.ride.distance)}`
                                            + ` ${this.uc.getUnitTitle("distance")}`}
                                        placeholderTextColor="#000" />

                                </View>
                                <View style={[
                                    styles.inputContainer,
                                    { width: "49%" }]}>
                                    <DurationIcon fill={"#000"} height={25} width={25} />
                                    <Text style={[styles.text, { width: "47%", marginTop: 4 }]}>
                                        {i18n.t("duration")}
                                    </Text>
                                    <TextInput style={[styles.value, { width: "100%" }]}
                                        ref={(ref) => textInputRef = ref}
                                        placeholder={`${(this.state.ride.duration / 60).toFixed(1)} h`}
                                        placeholderTextColor="#000"
                                        keyboardType={"numeric"}
                                        textAlign={"right"}
                                        onChangeText={
                                            (text) => this.setState({ tmp: text })
                                        }
                                        onBlur={() => {
                                            this.updatePrefs({ duration: this.state.tmp * 60 });
                                            textInputRef.clear()
                                        }}
                                    />
                                </View>
                            </View>
                            <View style={{ flexDirection: "row" }}>
                                <TouchableNativeFeedback
                                    onPress={() => this.setState({ isRideDatePickerVisible: true })}>
                                    <View style={[
                                        styles.inputContainer,
                                        { width: "49%", marginRight: 6 }]}>
                                        <CalendarIcon fill={"#000"} height={25} width={25} />
                                        <TextInput style={[styles.text, { width: "47%" }]}
                                            ref={(ref) => textInputRef = ref}
                                            placeholder={i18n.t("date")} editable={false}
                                            value={`${months[rideDate.getMonth()]} ${rideDate.getDate()}`}
                                        />
                                    </View>
                                </TouchableNativeFeedback>
                                <TouchableNativeFeedback
                                    onPress={() => this.setState({ isRideTimePickerVisible: true })}>
                                    <View style={[
                                        styles.inputContainer,
                                        { width: "49%" }]}>
                                        <ClockIcon fill={"#000"} height={25} width={25} />
                                        <TextInput style={[styles.text, { width: "47%" }]}
                                            ref={(ref) => textInputRef = ref}
                                            placeholder={i18n.t("startTime")}
                                            value={`${this.tc.getHour(rideTime[0])}:${rideTime[1]}`
                                                + ` ${this.tc.getDayPart()}`}
                                            editable={false}
                                            pointerEvents="none" />
                                    </View>
                                </TouchableNativeFeedback>
                            </View>
                            <View style={{
                                flexDirection: "row",
                                marginTop: Dimensions.get('window').height * 0.2 - 130
                            }}>
                                <SpeedIcon fill={"#000"} height={20} width={20} style={{ marginTop: 8 }} />
                                <Text style={[styles.headText, { marginLeft: 5 }]}>
                                    Ride speed {this.uc.getUnitTitle("speed")}:
                                </Text>
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <SpeedBtn speed={this.uc.convert("speed", 15)}
                                    onPress={() => this.updatePrefs({ avg_speed: 15 })}
                                    selected={this.state.ride.avg_speed == 15} />
                                <SpeedBtn speed={this.uc.convert("speed", 18)}
                                    onPress={() => this.updatePrefs({ avg_speed: 18 })}
                                    selected={this.state.ride.avg_speed == 18} />
                                <SpeedBtn speed={this.uc.convert("speed", 21)}
                                    onPress={() => this.updatePrefs({ avg_speed: 21 })}
                                    selected={this.state.ride.avg_speed == 21} />
                                <SpeedBtn speed={this.uc.convert("speed", 24)}
                                    onPress={() => this.updatePrefs({ avg_speed: 24 })}
                                    selected={this.state.ride.avg_speed == 24} />
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <SpeedBtn speed={this.uc.convert("speed", 27)}
                                    onPress={() => this.updatePrefs({ avg_speed: 27 })}
                                    selected={this.state.ride.avg_speed == 27} />
                                <SpeedBtn speed={this.uc.convert("speed", 30)}
                                    onPress={() => this.updatePrefs({ avg_speed: 30 })}
                                    selected={this.state.ride.avg_speed == 30} />
                                <SpeedBtn speed={this.uc.convert("speed", 33)}
                                    onPress={() => this.updatePrefs({ avg_speed: 33 })}
                                    selected={this.state.ride.avg_speed == 33} />
                                <SpeedBtn speed={`>${this.uc.convert("speed", 35)}`}
                                    onPress={() => this.updatePrefs({ avg_speed: 35 })}
                                    selected={this.state.ride.avg_speed == 35} />
                            </View>
                            <View style={{
                                flexDirection: "row",
                                marginTop: Dimensions.get('window').height * 0.2 - 130
                            }}>
                                <BikeIcon fill={"#000"} height={20} width={20} style={{ marginTop: 8 }} />
                                <Text style={[styles.headText, { marginLeft: 5 }]}>
                                    {i18n.t("prefBikeType")}:
                                </Text>
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <BikeTypeBtn title="Road"
                                    onPress={() => this.updatePrefs({ bike_type: "road" })}
                                    selected={this.state.ride.bike_type == "road"} />
                                <BikeTypeBtn title="Gravel"
                                    onPress={() => this.updatePrefs({ bike_type: "gravel" })}
                                    selected={this.state.ride.bike_type == "gravel"} />
                                <BikeTypeBtn title="MTB"
                                    onPress={() => this.updatePrefs({ bike_type: "mtb" })}
                                    selected={this.state.ride.bike_type == "mtb"} />
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <BikeTypeBtn title="Touring"
                                    onPress={() => this.updatePrefs({ bike_type: "touring" })}
                                    selected={this.state.ride.bike_type == "touring"} />
                                <BikeTypeBtn title="E-Touring"
                                    onPress={() => this.updatePrefs({ bike_type: "eTouring" })}
                                    selected={this.state.ride.bike_type == "eTouring"} />
                                <BikeTypeBtn title="E-MTB"
                                    onPress={() => this.updatePrefs({ bike_type: "eMtb" })}
                                    selected={this.state.ride.bike_type == "eMtb"} />
                            </View>
                            <Button
                                onPress={() => { this.setState({ page: 2 }) }}
                                title={i18n.t("next")}
                                style={styles.nextBtn}
                            />
                        </View>
                        <RideSourceModal
                            visible={this.state.isRideSourceModalVisible}
                            onSubmit={(value) => {
                                this.handleImportFrom(value)
                            }}
                            onClose={() => { this.setState({ isRideSourceModalVisible: false }) }}
                        />
                        <DatePicker
                            visible={this.state.isRideDatePickerVisible}
                            mode={"date"}
                            value={rideDate}
                            minimumDate={this.defDate}
                            onChange={(date) => { this.handleRideDate(date) }}
                        />
                        <DatePicker
                            visible={this.state.isRideTimePickerVisible}
                            mode={"time"}
                            value={rideDate}
                            onChange={(date) => { this.handleRideTime(date) }}
                        />
                    </KeyboardAvoidingView>
                </TouchableWithoutFeedback>
            } else if (this.state.page == 2) {
                return <TouchableWithoutFeedback
                    onPress={() => Keyboard.dismiss()}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === "ios" ? "padding" : "height"}
                        style={styles.container}>
                        <Header onBack={() => this.handleBackClick()}
                            title={i18n.t("newRideTitle")} />
                        <View style={styles.inputsView}>
                            <View style={styles.inputContainer}>
                                <EditIcon fill={"#000"} height={25} width={25} />
                                <TextInput
                                    onChangeText={(title) => { this.updatePrefs({ title: title }) }}
                                    placeholder={i18n.t("rideName")}
                                    defaultValue={this.state.ride.title}
                                    setTextInputRef={(ref) => { textInputRef = ref }}
                                    limit={150}
                                    style={styles.textInput}
                                />
                            </View>
                            <View style={[styles.inputContainer, { height: "20%", paddingTop: 10 }]}>
                                <CommentsIcon fill={"#000"} height={25} width={25} />
                                <TextInput
                                    ref={(ref) => textInputRef = ref}
                                    style={[styles.textInput, { height: "100%", textAlignVertical: "top" }]}
                                    onChangeText={(text) => {
                                        this.updatePrefs({ comment: text })
                                    }}
                                    limit={2000}
                                    placeholder={i18n.t("commentsNDetails")}
                                    defaultValue={this.state.ride.comment}
                                    multiline={true} />
                            </View>
                            <View style={[styles.inputContainer, { width: "100%" }]}>
                                <ParticpantsIcon fill={"#000"} height={25} width={25} />
                                <Text style={[styles.text, { width: "47%", marginTop: 4 }]}>
                                    {i18n.t("participant_limit")}
                                </Text>
                                <TextInput
                                    ref={(ref) => textInputRef = ref}
                                    style={[
                                        styles.value,
                                        { textAlign: "right", width: "100%" }
                                    ]}
                                    keyboardType='numeric'
                                    onChangeText={
                                        (text) => this.updatePrefs({ participant_limit: text })
                                    }
                                    defaultValue={this.state.ride.participant_limit}
                                />
                            </View>
                            <View style={{
                                flexDirection: "row",
                                marginTop: Dimensions.get('window').height * 0.2 - 130
                            }}>
                                <SpeedIcon fill={"#000"} height={20} width={20} style={{ marginTop: 8 }} />
                                <Text style={[styles.headText, { marginLeft: 5 }]}>
                                    Ride difficulty:
                                </Text>
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <ColorBtn color={"#589D6F"} title="#easy"
                                    onPress={() => { this.updatePrefs({ difficulty: 1 }) }}
                                    selected={this.state.ride.difficulty == 1} />
                                <ColorBtn color={"#1d53f5"} title="#medium"
                                    onPress={() => { this.updatePrefs({ difficulty: 2 }) }}
                                    selected={this.state.ride.difficulty == 2} />
                                <ColorBtn color={"#fa0f0f"} title="#hard"
                                    onPress={() => { this.updatePrefs({ difficulty: 3 }) }}
                                    selected={this.state.ride.difficulty == 3} />
                            </View>
                            <View style={{
                                flexDirection: "row",
                                marginTop: Dimensions.get('window').height * 0.2 - 130
                            }}>
                                <SpeedIcon fill={"#000"} height={20} width={20} style={{ marginTop: 8 }} />
                                <Text style={[styles.headText, { marginLeft: 5 }]}>
                                    Ride type:
                                </Text>
                            </View>
                            <View style={styles.optionBtnContainer}>
                                <ColorBtn color={"#000"} title="#coffeeride"
                                    onPress={() => { this.handleRideTypeSelect("coffeeRide") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.coffeeRide)} />
                                <ColorBtn color={"#000"} title="#networking"
                                    onPress={() => { this.handleRideTypeSelect("networking") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.networking)} />
                                <ColorBtn color={"#000"} title="#training"
                                    onPress={() => { this.handleRideTypeSelect("training") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.training)} />
                                <ColorBtn color={"#000"} title="#seeing"
                                    onPress={() => { this.handleRideTypeSelect("seeing") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.seeing)} />
                                <ColorBtn color={"#000"} title="#travel"
                                    onPress={() => { this.handleRideTypeSelect("travel") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.travel)} />
                                <ColorBtn color={"#000"} title="#leisure"
                                    onPress={() => { this.handleRideTypeSelect("leisure") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.leisure)} />
                                <ColorBtn color={"#000"} title="#sport"
                                    onPress={() => { this.handleRideTypeSelect("sport") }}
                                    selected={this.state.ride.ride_type.includes(rideTypes.sport)} />
                            </View>
                            <Button
                                onPress={() => { this.handlePostRide() }}
                                title={i18n.t("save")}
                                style={styles.nextBtn}
                            />
                        </View>
                        <ShareRideModal
                            visible={this.state.isRideShareModalVisible}
                            onClose={() => {
                                this.setState({ isRideShareModalVisible: false })
                                this.navigation.navigate('Home', { refresh: true })
                            }}
                            newRideId={this.state.newRideId}
                            date={this.state.ride.date}
                        />
                    </KeyboardAvoidingView>
                </TouchableWithoutFeedback>
            }
        } else {
            return null
        }
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    inputsView: {
        height: "100%",
        paddingTop: 20,
        alignItems: "center",
        marginHorizontal: 20
    },

    inputContainer: {
        height: 40,
        flexDirection: "row",
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 10,
        paddingTop: 5,
        paddingLeft: 5,
        marginVertical: 3,
    },

    headText: {
        fontSize: 20,
        marginVertical: 5,
        width: "90%",
        textAlign: "left"
    },

    text: {
        width: "83%",
        marginTop: -4,
        marginLeft: 10,
        color: "#000"
    },

    textInput: {
        width: "90%",
        marginTop: 0,
        marginLeft: 10,
        height: 27
    },

    placeholder: {
        opacity: 0.3
    },

    value: {
        position: "absolute",
        right: 5,
        top: Device.brand === "Apple" ? 10 : 5,
    },

    nextBtn: {
        width: "100%",
        marginTop: "10%"
    },

    optionBtnContainer: {
        flexDirection: "row",
        width: "100%",
        flexWrap: "wrap",
        justifyContent: "center"
    }
});