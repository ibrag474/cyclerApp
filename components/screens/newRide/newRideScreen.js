import React from 'react';
import {
    StyleSheet, View, FlatList, Text, TextInput, KeyboardAvoidingView,
    TouchableNativeFeedback, Alert, Keyboard, Appearance as Appr
} from 'react-native';
import Slider from '../../sliders/slider';
import Header from '../../headers/headerWBtn';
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
import BikeIcon from '../../../icons/bikeMinimalistic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountingTextInput from '../../countingTextInput';
import UnitConverter from '../../../utils/UnitConverter';
import TimeConverter from '../../../utils/TimeConverter';
import amp from '../../../utils/analyticsAmplitude';

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")]

let rideNameInputRef = null
let rideCommentInputRef = null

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
                bike_type: 'road',
                group_type: 'A',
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
            isAvgSpdModalVisible: false,
            isDistModalVisible: false,
            isDurModalVisible: false,
            isRideSourceModalVisible: false,
            isChangeStartCoordsVisible: false,
            isRideDatePickerVisible: false,
            isRideTimePickerVisible: false,
            isRideTitleModalVisible: false,
            isRideGroupTypeModalVisible: false,
            isRideBikeTypeModalVisible: false,
            isRideCommentModalVisible: false,
            isRideDistSliderModalVisible: false,
            isRideVisibilityTypeModalVisible: false,
            isTrackPointsAdded: false,
            isDurationSetManually: false,
            isSpeedSetManually: false,
            isCreateBtnClicked: false,
            isAdvancedOptionsVisible: false,
            isRideShareModalVisible: false,
            importFinished: false,
            submitBtnTitle: i18n.t("createRideBtn"),
            routeImportStatus: ''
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
        } else {
            this.setState({ isRideSourceModalVisible: true })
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

    handleKeyboardHide() {
        rideNameInputRef.blur()
        rideCommentInputRef.blur()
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
                this.setState({ isRideSourceModalVisible: false, })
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
            this.setState({ isRideTimePickerVisible: true })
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

    render() {
        const rideDate = new Date(this.state.ride.date == null ? this.defDate : this.state.ride.date);
        const rideTime = new Date(this.state.ride.date).toLocaleTimeString().split(':');
        let optionsList = []
        if (this.state.ucInit) {
            optionsList = [
                {
                    id: '2', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 70 }}>
                        <CountingTextInput
                            style={styles.textInput}
                            setTextInputRef={(ref) => { rideNameInputRef = ref }}
                            onChangeText={(text) => { this.updatePrefs({ title: text }) }}
                            placeholder={i18n.t("addRideName")}
                            limit={150}
                            defaultValue={this.state.ride.title}
                        />
                    </View>
                },
                {
                    id: '3', component: <TouchableNativeFeedback
                        onPress={() => {
                            this.openMap()
                        }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                            <Text style={styles.optionValue}>
                                {this.state.ride.start_lat !== null ? `${this.state.ride.start_lat} | ${this.state.ride.start_lon} >` : ''}
                            </Text>
                        </View>
                    </TouchableNativeFeedback>

                },
                {
                    id: '4', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideDatePickerVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                            <Text style={styles.optionValue}>
                                {
                                    this.state.ride.date !== null ?
                                        `${months[rideDate.getMonth()]} ${rideDate.getDate()}`
                                        :
                                        '–'
                                }
                            </Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '5', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideTimePickerVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("startTime")}</Text>
                            <Text style={styles.optionValue}>
                                {
                                    this.state.ride.date !== null ?
                                        `${this.tc.getHour(rideTime[0])}:${rideTime[1]}`
                                        + ` ${this.tc.getDayPart()}`
                                        :
                                        '–'
                                }
                            </Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '6', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isAvgSpdModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                            <Text style={styles.optionValue}>{
                                `${this.uc.convert("speed", this.state.ride.avg_speed)}`
                                + ` ${this.uc.getUnitTitle("speed")}`
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '7', component: <Slider
                        min={10}
                        max={60}
                        step={1}
                        defaultValue={this.state.ride.avg_speed}
                        onValueChanged={(value) => {
                            this.updatePrefs({ avg_speed: value });
                            this.autoDurationOrSpeedSet('spd', value);
                            this.setState({ isSpeedSetManually: true });
                        }}
                    />
                },
                {
                    id: '8', component: <TouchableNativeFeedback
                        onPress={() => {
                            if (this.state.ride.source === "free")
                                this.setState({ isDistModalVisible: true })
                        }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                            <Text style={styles.optionValue}>{
                                `${this.uc.convert("distance", this.state.ride.distance)}`
                                + ` ${this.uc.getUnitTitle("distance")}`
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '9', component: <Slider
                        min={0}
                        max={500000}
                        step={5000}
                        disabled={this.state.ride.source !== "free"}
                        defaultValue={this.state.ride.distance}
                        onValueChanged={(value) => {
                            this.updatePrefs({ distance: value })
                        }}
                    />
                },
                {
                    id: '10', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isDurModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("duration")}</Text>
                            <Text style={styles.optionValue}>{`${(this.state.ride.duration / 60).toFixed(1)} h`}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '11', component: <Slider
                        min={0}
                        max={1440}
                        step={30}
                        defaultValue={this.state.ride.duration}
                        onValueChanged={(value) => {
                            this.updatePrefs({ duration: value });
                            this.autoDurationOrSpeedSet('dur', value);
                            this.setState({ isDurationSetManually: true });
                        }}
                    />
                },
                /*{
                    id: '12', component: <SelectionList
                        title={i18n.t("groupType")}
                        defaultValue={this.state.ride.group_type}
                        items={this.state.groupTypes}
                        updateSelection={(itemValue) => { this.updatePrefs({ group_type: itemValue }) }} />
                },*/
                {
                    id: '12', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideGroupTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("groupType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.groupTypes.find(gt => gt.value == this.state.ride.group_type).label
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '13', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideBikeTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("prefBikeType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.bikeTypes.find(bt => bt.value == this.state.ride.bike_type).label
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                /*{
                    id: '13', component: <SelectionList
                        title={i18n.t("prefBikeType")}
                        defaultValue={this.state.ride.bike_type}
                        items={this.state.bikeTypes}
                        updateSelection={(itemValue) => { this.updatePrefs({ bike_type: itemValue }) }} />
                },*/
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
                        <CountingTextInput
                            style={styles.textInput}
                            setTextInputRef={(ref) => { rideCommentInputRef = ref }}
                            onChangeText={(text) => { this.updatePrefs({ comment: text }) }}
                            placeholder={i18n.t("addComments")}
                            limit={2000}
                            multiline={true}
                            defaultValue={this.state.ride.comment}
                        />
                    </View>
                },
                {
                    id: '16', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isAdvancedOptionsVisible: !this.state.isAdvancedOptionsVisible }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("advancedOptions")}</Text>
                            <Text style={styles.optionValue}></Text>
                        </View>
                    </TouchableNativeFeedback>
                }
            ]

            if (!this.state.isImportFromBtnHidden) {
                optionsList.unshift({
                    id: '1', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideSourceModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("importFrom")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.routeImportStatus
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                })
            }

            if (this.state.isAdvancedOptionsVisible) {
                optionsList.push({
                    id: '17', component: <TouchableNativeFeedback
                        onPress={() => { }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>Watts/kg</Text>
                            <Text style={styles.optionValue}>
                                {
                                    this.state.ride.watts_kg == null ? '-' : this.state.ride.watts_kg / 10
                                }
                            </Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                    {
                        id: '18', component: <Slider
                            min={9}
                            max={50}
                            step={1}
                            defaultValue={this.state.ride.watts_kg}
                            onValueChanged={(value) => {
                                this.updatePrefs({ watts_kg: value > 9 ? value : null })
                            }}
                        />
                    },
                    {
                        id: '19', component: <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("participant_limit")}</Text>
                            <Text style={styles.optionValue}></Text>
                        </View>
                    },
                    {
                        id: '20', component: <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <TextInput
                                style={styles.textInput}
                                onChangeText={(text) => { this.updatePrefs({ participant_limit: text }) }}
                                placeholder={i18n.t("participant_limit")}
                                placeholderTextColor={Appr.getColorScheme() === "light" ? "#000" : "#c4c4c4"}
                                keyboardType="numeric"
                                defaultValue={this.state.ride.participant_limit}
                            />
                        </View>
                    },
                    {
                        id: '21', component: <TouchableNativeFeedback
                            onPress={() => { this.setState({ isRideVisibilityTypeModalVisible: true }) }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                                <Text style={styles.optionTitle}>{i18n.t("visibility")}</Text>
                                <Text style={styles.optionValue}>
                                    {
                                        this.state.visibilityTypes.find(
                                            v => v.value == this.state.ride.visibility
                                        ).label
                                    }
                                </Text>
                            </View>
                        </TouchableNativeFeedback>
                    })
            }
        }

        return <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={this.state.submitBtnTitle} navigation={this.navigation}
                    icon={<BikeIcon style={styles.headerIcon} fill={"#fff"} />} onPress={this.handlePostRide} />}
                style={styles.flatList}
                data={optionsList}
                removeClippedSubviews={false}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={[{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20
                    }, styles.unequalOptionBackground]}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? styles.equalOptionBackground : styles.unequalOptionBackground}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            {
                this.state.ucInit ? <TextInputModal
                    type={"numeric"}
                    visible={this.state.isAvgSpdModalVisible}
                    defaultValue={this.uc.convert("speed", this.state.ride.avg_speed).toString()}
                    onSubmit={(value) => {
                        if (value >= 10) {
                            this.updatePrefs({
                                avg_speed: Math.round(this.uc.convertToMetric("speed", value))
                            });
                            this.autoDurationOrSpeedSet('spd', value);
                            this.setState({ isAvgSpdModalVisible: false, isSpeedSetManually: true });
                        }
                    }}
                    onClose={() => { this.setState({ isAvgSpdModalVisible: false }) }}
                    title={i18n.t("avgSpeed")}
                /> : null
            }
            {
                this.state.ucInit ? <TextInputModal
                    type={"numeric"}
                    visible={this.state.isDistModalVisible}
                    defaultValue={this.uc.convert("distance", this.state.ride.distance / 1000).toString()}
                    onSubmit={(value) => {
                        this.updatePrefs({ distance: this.uc.convertToMetric("distance", value * 1000) });
                        this.setState({ isDistModalVisible: false });
                    }}
                    onClose={() => { this.setState({ isDistModalVisible: false }) }}
                    title={i18n.t("distance")}
                /> : null
            }
            <TextInputModal
                type={"numeric"}
                visible={this.state.isDurModalVisible}
                defaultValue={(this.state.ride.duration / 60).toString()}
                onSubmit={(value) => {
                    this.updatePrefs({ duration: (value * 60) });
                    this.autoDurationOrSpeedSet('dur', value);
                    this.setState({ isDurModalVisible: false, isDurationSetManually: true });
                }}
                onClose={() => { this.setState({ isDurModalVisible: false }) }}
                title={i18n.t("duration")}
            />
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
            <ConfirmationModal
                visible={this.state.isChangeStartCoordsVisible}
                title={i18n.t("changeStartCoordsModalTitle")}
                onSubmit={() => {
                    this.setState({ isChangeStartCoordsVisible: false })
                    this.openMap()
                }}
                closeBtn={this.state.ride.source !== "free"}
                submitBtnTitle={i18n.t("changeStartCoordsPositive")}
                closeBtnTitle={i18n.t("changeStartCoordsNegative")}
                onClose={() => {
                    this.setState({ isChangeStartCoordsVisible: false })
                }}
            />
            <TextInputModal
                type={"default"}
                visible={this.state.isRideTitleModalVisible}
                defaultValue={this.state.ride.title}
                placeholder={i18n.t("addRideName")}
                onSubmit={(value) => {
                    this.updatePrefs({ title: value.substring(0, 150) });
                    this.setState({
                        isRideTitleModalVisible: false,
                        isRideBikeTypeModalVisible: true
                    });
                }}
                closeBtn={false}
                onClose={() => {
                    this.setState({ isRideTitleModalVisible: false });
                }}
                title={i18n.t("addRideName")}
            />
            <SelectionListModal
                visible={this.state.isRideGroupTypeModalVisible}
                title={i18n.t("groupType")}
                options={this.state.groupTypes}
                onClose={() => this.setState({ isRideGroupTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ group_type: value })
                    this.setState({
                        isRideGroupTypeModalVisible: false
                    })
                }} />
            <SelectionListModal
                visible={this.state.isRideBikeTypeModalVisible}
                title={i18n.t("prefBikeType")}
                options={this.state.bikeTypes}
                onClose={() => this.setState({ isRideBikeTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ bike_type: value })
                    this.setState({
                        isRideBikeTypeModalVisible: false,
                        isChangeStartCoordsVisible: !this.state.importFinished,
                        importFinished: true
                    })
                }} />
            <SelectionListModal
                visible={this.state.isRideVisibilityTypeModalVisible}
                title={i18n.t("visibility")}
                options={this.state.visibilityTypes}
                onClose={() => this.setState({ isRideVisibilityTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ visibility: value })
                    this.setState({
                        isRideVisibilityTypeModalVisible: false,
                    })
                }} />
            <RideDistanceModal
                visible={this.state.isRideDistSliderModalVisible}
                title={i18n.t("distance")}
                defaultValue={this.state.ride.distance}
                onClose={() => this.setState({ isRideDistSliderModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ distance: value })
                    this.setState({
                        isRideDistSliderModalVisible: false,
                        isRideDatePickerVisible: true
                    })
                }} />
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
        borderTopRightRadius: 20,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: '200',
        opacity: 0.5,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    textInput: {
        width: "100%",
        borderRadius: 5,
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});