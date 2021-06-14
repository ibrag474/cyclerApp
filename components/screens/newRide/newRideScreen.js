import React from 'react';
import { StyleSheet, View, FlatList, Text, TextInput, TouchableNativeFeedback, Clipboard } from 'react-native';
import Slider from '../../sliders/slider';
import Header from '../../headers/headerWBtn';
import filterIcon from '../../../icons/filter';
import ToggleSwitch from '../../switch';
import SelectionList from '../../picker';
import TextInputModal from '../../modals/textInputModal';
import DatePicker from '../../datePicker';
import i18n from "../../../i18n";
import { getMyStravaRide, postRide } from '../../../api/ridesApi';
import * as Location from 'expo-location';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import XMLParser from 'react-xml-parser';
import FlashMessage, { showMessage } from "react-native-flash-message";
import haversine from '../../../utils/haversine';
import RideSourceModal from '../../modals/rideSourceModal'
import PlusIcon from '../../../icons/plus';

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")]

export default class NewRideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.flipOnlyFriendRidesToggle = this.flipOnlyFriendRidesToggle.bind(this)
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
                bike_type: 'all',
                group_type: 'a',
                avg_speed: '0',
                distance: '0',
                duration: '0',
                date: this.defDate,
                time: this.defDate,
                title: '',
                comment: '',
                start_lat: null,
                start_lon: null,
                trackpoints: [],
                source: null,
                source_url: null,
                participant_limit: "16",
                watts_kg: null,
                visibility: 'a' // cyqler://app/ride/YYruPWO7IkT
            },
            bikeTypes: [
                { label: i18n.t("all"), value: "all" },
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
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
            //UI states
            isImportFromBtnHidden: false,
            isAvgSpdModalVisible: false,
            isDistModalVisible: false,
            isDurModalVisible: false,
            isRideSourceModalVisible: false,
            isRideDatePickerVisible: false,
            isRideTimePickerVisible: false,
            isRideTitleModalVisible: false,
            isRideCommentModalVisible: false,
            isTrackPointsAdded: false,
            isDurationSetManually: false,
            isSpeedSetManually: false,
            submitBtnTitle: i18n.t("newRideTitle")
        }
    }

    componentDidMount() {
    }

    async componentDidUpdate() {
        try {
            if (this.props.route.params.stravaRideId != this.state.stravaRideId) {
                this.setState({ stravaRideId: this.props.route.params.stravaRideId, isTrackPointsAdded: true })
                let { coords } = await Location.getLastKnownPositionAsync()
                    .catch(err => {
                        alert(i18n.t("getLocationErr"))
                    })
                getMyStravaRide({ coords: coords, id: this.props.route.params.stravaRideId })
                    .then(res => {
                        const trackpoints = res.trackpoints
                        let distance = 0
                        let i = 0;
                        while (i < trackpoints.length - 4) {
                            distance += haversine(trackpoints[i], trackpoints[i + 1], trackpoints[i + 2], trackpoints[i + 3])
                            i += 4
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
                    })
                    .catch(err => {
                        console.log(err)
                        alert(err.message)
                    })
            }
        } catch (e) {

        }
    }

    updatePrefs(items) {
        let newState = this.state.ride
        for (let key in items) {
            if (items[key] !== "" && items[key] != NaN)
                newState[key] = items[key]
        }
        this.setState({ ride: newState })
    }

    autoDurationOrSpeedSet(param, value) {
        switch (param) {
            case 'spd':
                if (!this.state.isDurationSetManually)
                    this.updatePrefs({ duration: parseInt(((this.state.ride.distance / value * 60) + (this.state.ride.distance / value * 60) * 0.2) / 1000) })
                break;
            case 'dur':
                if (!this.state.isSpeedSetManually)
                    this.updatePrefs({ avg_speed: parseInt(((this.state.ride.distance / (value / 60)) - (this.state.ride.distance / value) * 0.2) / 1000) })
                break;
        }
    }

    async handlePostRide() {
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                alert(i18n.t("getLocationErr"))
            })
        let state = this.state.ride
        state.lat = coords.latitude
        state.lon = coords.longitude
        postRide(state)
            .then(res => {
                this.navigation.goBack()
            })
            .catch(err => {
                console.log(err)
                alert(err.message)
            })
    }

    handleSelectGpxFile() {
        DocumentPicker.getDocumentAsync()
            .then(({ type, uri }) => {
                if (type === "success") {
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
                                i += 4
                            }
                            this.updatePrefs({ trackpoints: trackpoints, distance: parseInt(distance), source: "gpx" })
                            this.setState({ isTrackPointsAdded: true })
                        })
                        .catch(err => {
                            console.error(err)
                            alert("Failed to import gpx.")
                            this.setState({ isTrackPointsAdded: false })
                        })
                }
            })
            .catch(err => {
                console.error(err)
            })
    }

    handleImportFrom(selection) {
        switch (selection) {
            case 'strava':
                this.navigation.navigate('MyStravaRides', {})
                break;
            case 'gpx':
                this.handleSelectGpxFile()
                break;
        }
    }

    flipOnlyFriendRidesToggle() {
        this.updatePrefs({ onlyFriendRide: !this.state.onlyFriendRides })
    }

    handleRideDate(date) {
        if (date) {
            this.setState({ isRideDatePickerVisible: false })
            this.updatePrefs({ date: date })
        } else {
            this.setState({ isRideDatePickerVisible: false })
        }
    }

    handleRideTime(time) {
        if (time) {
            this.setState({ isRideTimePickerVisible: false })
            this.updatePrefs({ time: time })
        } else {
            this.setState({ isRideTimePickerVisible: false })
        }
    }

    render() {
        const rideDate = new Date(this.state.ride.date);
        const rideTime = new Date(this.state.ride.time).toLocaleTimeString().split(':');
        let optionsList = [
            {
                id: '2', component: <TouchableNativeFeedback
                    onPress={() => {
                        this.state.ride.trackpoints.length > 1 ?
                            [Clipboard.setString(`${this.state.ride.trackpoints[0]} | ${this.state.ride.trackpoints[1]}`),
                            showMessage({ message: i18n.t("cpToClipboard"), type: "info" })]
                            : ''
                    }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                        <Text style={styles.optionValue}>
                            {this.state.ride.trackpoints.length > 1 ? `${this.state.ride.trackpoints[0]} | ${this.state.ride.trackpoints[1]}` : ''}
                        </Text>
                    </View>
                </TouchableNativeFeedback>

            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isAvgSpdModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                        <Text style={styles.optionValue}>{`${this.state.ride.avg_speed} km/h`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '4', component: <Slider
                    min={0}
                    max={50}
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
                id: '5', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDistModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                        <Text style={styles.optionValue}>{`${(this.state.ride.distance / 1000).toFixed(2)} km`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '6', component: <Slider
                    min={0}
                    max={500000}
                    step={5000}
                    defaultValue={this.state.ride.distance}
                    onValueChanged={(value) => {
                        this.updatePrefs({ distance: value })
                    }}
                />
            },
            {
                id: '7', component: <TouchableNativeFeedback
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
                id: '8', component: <Slider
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
            {
                id: '9', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDurModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>W/kg</Text>
                        <Text style={styles.optionValue}>{this.state.ride.watts_kg / 10}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '10', component: <Slider
                    min={0}
                    max={100}
                    step={5}
                    defaultValue={this.state.ride.watts_kg}
                    onValueChanged={(value) => { this.updatePrefs({ watts_kg: value }) }}
                />
            },
            {
                id: '11', component: <SelectionList
                    title={i18n.t("groupType")}
                    defaultValue={this.state.ride.group_type}
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.updatePrefs({ group_type: itemValue }) }} />
            },
            {
                id: '12', component: <SelectionList
                    title={i18n.t("prefBikeType")}
                    defaultValue={this.state.ride.bike_type}
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.updatePrefs({ bike_type: itemValue }) }} />
            },
            {
                id: '13', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideDatePickerVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                        <Text style={styles.optionValue}>{`${months[rideDate.getMonth()]} ${rideDate.getDate()}`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '14', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideTimePickerVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("time")}</Text>
                        <Text style={styles.optionValue}>{`${rideTime[0]}:${rideTime[1]}`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '15', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("picture")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '16', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("rideName")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '17', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <TextInput
                        style={styles.textInput}
                        onChangeText={(text) => { this.updatePrefs({ title: text }) }}
                        placeholder={i18n.t("addName")}
                        defaultValue={this.state.ride.title}
                    />
                </View>
            },
            {
                id: '18', component: <SelectionList
                    title={i18n.t("visibility")}
                    defaultValue={this.state.ride.visibility}
                    items={this.state.visibilityTypes}
                    updateSelection={(itemValue) => { this.updatePrefs({ visibility: itemValue }) }} />
            },
            {
                id: '19', component: <ToggleSwitch isEnabled={this.state.ride.onlyFriendRides} changeState={this.flipOnlyFriendRidesToggle}
                    title={i18n.t("friendRidesOnly")} />
            },
            {
                id: '20', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("participant_limit")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '21', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <TextInput
                        style={styles.textInput}
                        onChangeText={(text) => { this.updatePrefs({ participant_limit: text }) }}
                        placeholder={i18n.t("participant_limit")}
                        keyboardType="numeric"
                        defaultValue={this.state.ride.participant_limit}
                    />
                </View>
            },
            {
                id: '22', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("comments")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '23', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideCommentModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                        <Text style={styles.optionTitle}>
                            {this.state.ride.comment ? this.state.ride.comment : i18n.t("addComments")}</Text>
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
                            this.state.isTrackPointsAdded ? 'V' : ''
                        }</Text>
                    </View>
                </TouchableNativeFeedback>
            })
        }
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={this.state.submitBtnTitle} navigation={this.navigation}
                    icon={<PlusIcon style={styles.headerIcon} fill={"#fff"} />} onPress={this.handlePostRide} />}
                style={styles.flatList}
                data={optionsList}
                removeClippedSubviews={false}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20, backgroundColor: '#f1f1f1'
                    }}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? { backgroundColor: '#fff' } : { backgroundColor: '#f1f1f1' }}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isAvgSpdModalVisible}
                defaultValue={this.state.ride.avg_speed.toString()}
                onSubmit={(value) => {
                    this.updatePrefs({ avg_speed: value.toString() });
                    this.autoDurationOrSpeedSet('spd', value);
                    this.setState({ isAvgSpdModalVisible: false, isSpeedSetManually: true });
                }}
                onClose={() => { this.setState({ isAvgSpdModalVisible: false }) }}
                title={i18n.t("avgSpeed")}
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isDistModalVisible}
                defaultValue={(this.state.ride.distance / 1000).toString()}
                onSubmit={(value) => {
                    this.updatePrefs({ distance: (value * 1000).toString() });
                    this.setState({ isDistModalVisible: false });
                }}
                onClose={() => { this.setState({ isDistModalVisible: false }) }}
                title={i18n.t("distance")}
            />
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
            <TextInputModal
                placeholder={"Comment your ride..."}
                type={"default"}
                visible={this.state.isRideCommentModalVisible}
                defaultValue={this.state.ride.comment}
                onSubmit={(value) => {
                    this.updatePrefs({ comment: value });
                    this.setState({ isRideCommentModalVisible: false })
                }}
                onClose={() => { this.setState({ isRideCommentModalVisible: false }) }}
                title={i18n.t("comments")}
            />
            <RideSourceModal
                visible={this.state.isRideSourceModalVisible}
                onSubmit={(value) => {
                    this.handleImportFrom(value)
                    this.setState({ isRideSourceModalVisible: false })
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
                value={new Date()}
                onChange={(time) => { this.handleRideTime(time) }}
            />
            <FlashMessage style={styles.flashMessage} />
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
        fontSize: 20,
        top: 10,
        left: 20
    },

    optionValue: {
        position: 'absolute',
        top: 10,
        right: 20,
        fontSize: 20,
        fontWeight: '200',
        opacity: 0.5
    },

    textInput: {
        width: "100%",
        borderRadius: 5,
        paddingVertical: 0,
        paddingHorizontal: 20,
    },

    flashMessage: {
        backgroundColor: "#333333"
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});