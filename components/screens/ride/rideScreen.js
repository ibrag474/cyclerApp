import React from 'react'
import {
    StyleSheet, View, FlatList, Text, TouchableNativeFeedback,
    ImageBackground, Clipboard, BackHandler, Linking,
    Appearance as Appr, Share, Platform
} from 'react-native'
import * as Location from 'expo-location'
import BackBtn from '../../buttons/backButton'
import SendIcon from '../../../icons/send'
import i18n from "../../../i18n"
import { getRide, getRideParticipants, joinRide, leaveRide }
    from "../../../api/ridesApi"
import Button from '../../buttons/button'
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

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

const groupType = {
    M: i18n.t("man"),
    W: i18n.t("woman"),
    A: i18n.t("all")
}

const getTime = (hours, minutes) => {
    let timeString = ''
    if (hours < 10) timeString += '0'
    timeString += hours + ':'
    if (minutes < 10) timeString += '0'
    timeString += minutes
    return timeString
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
                    // Absolutely no reason to not draw entire route!
                    navigation.navigate("Map", {
                        start_lat: ride.start_lat,
                        start_lng: ride.start_lon,
                        trackpoints: ride.trackpoints,
                        screen: "NewRide",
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
                    Platform.OS === "ios" ?
                        Share.share({ url: `${BASE_URL}share?id=${ride.id}` }) :
                        Share.share({ message: `${BASE_URL}share?id=${ride.id}` })
                }}
                background={TouchableNativeFeedback.Ripple('#707070', true)}
            >
                <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t('shareLink')}</Text>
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
                alert(i18n.t("getLocationErr"))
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
                alert(err.message)
            })
    }

    handleJLButton() {
        if (this.state.ride.status !== 'p') {
            joinRide(this.state.ride.id)
                .then(() => {
                    this.setState({ jLBtnTitle: i18n.t("leaveRide") })
                    this.updatePrefs({ status: 'p' })
                })
                .catch(err => {
                    console.log(err)
                    alert(err.message)
                })
        } else {
            leaveRide(this.state.ride.id)
                .then(() => {
                    this.navigation.goBack()
                })
                .catch(err => {
                    console.log(err)
                    alert(err.message)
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

<<<<<<< HEAD
            },
            {
                id: '4', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.ride.avg_speed} km/h`}</Text>
                </View>
            },
            {
                id: '5', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.ride.distance / 1000).toFixed(1)} km`}</Text>
                </View>
            },
            {
                id: '6', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("duration")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.ride.duration / 60).toFixed(1)} h`}</Text>
                </View>
            },
            {
                id: '7', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDurModalVisible: true }) }}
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
                id: '8', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("groupType")}</Text>
                    <Text style={styles.optionValue}>
                        {groupType[this.state.ride.group_type]}
                    </Text>
                </View>
            },
            {
                id: '9', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("prefBikeType")}</Text>
                    <Text style={styles.optionValue}>{i18n.t(this.state.ride.bike_type)}</Text>
                </View>
            },
            {
                id: '10', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                    <Text style={styles.optionValue}>
                        {`${months[new Date(this.state.ride.date).getMonth()]} ${new Date(this.state.ride.date).getDate()}`}
                    </Text>
                </View>
            },
            {
                id: '11', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("startTime")}</Text>
                    <Text style={styles.optionValue}>
                        {`${getTime(new Date(this.state.ride.date).getHours(), new Date(this.state.ride.date).getMinutes())}`}
                    </Text>
                </View>
            },
            {
                id: '12', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t('author')}</Text>
                    <Text style={styles.optionValue}>{this.state.ride.author}</Text>
                </View>
            },
            {
                id: '13', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.ride.from_me / 1000).toFixed(1)} km`}</Text>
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
                        {this.state.ride.comment}
                    </Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '16', component: <TouchableNativeFeedback
                    onPress={() => {
                        Clipboard.setString(`https://cyqler.com/internal-test-api/share?id=${this.state.ride.id}`),
                            showMessage({ message: i18n.t("cpToClipboard"), type: "info" })
                    }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t('shareLink')}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                </TouchableNativeFeedback>
=======
        const downloadedFile = await downloadResumable.downloadAsync()
        if (downloadedFile.status == 200) {
            const shareResult = await Sharing.shareAsync(downloadedFile.uri, {
                uti: "public.item",
                mimeType: "application/gpx+xml"
            })
            FileSystem.deleteAsync(downloadedFile.uri, { idempotent: true })
        } else {
            alert("Download failed.")
        }
    }
>>>>>>> development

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
                alert(err.message)
            })
    }

    render() {
        let list = this.state.rideLoaded ?
            renderItems(this, this.navigation, this.state.ride, this.uc, this.tc, this.state.permissions)
            : []
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<View style={styles.headerContainer}>
                    <BackBtn onPress={() => {
                        this.onBackPressed()
                    }} />
                    <TouchableNativeFeedback
                        onPress={() => {
                            if (this.state.ride.source === "gpx") {
                                this.navigation.navigate('ImageViewer', {
                                    source: { uri: this.state.ride.mapImg },
                                    imageWidth: 1280,
                                    imageHeight: 720
                                })
                            } else if (this.state.ride.source === "strava") {
                                Linking.openURL(this.state.ride.source_url)
                            } else if (this.state.ride.source === "free") {
                                this.navigation.navigate("Map", {
                                    start_lat: this.state.ride.start_lat,
                                    start_lng: this.state.ride.start_lon,
                                    screen: "Ride",
                                })
                            }
                        }}
                    >
                        <ImageBackground
                            source={{ uri: this.state.ride.mapImg }}
                            style={{
                                flex: 1, resizeMode: 'cover', justifyContent: 'center',
                                alignItems: 'center', paddingTop: 100
                            }}>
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
                        </ImageBackground>
                    </TouchableNativeFeedback>

                    <View style={styles.radiusMaker}></View>
                </View>
                }
                style={styles.flatList}
                data={list}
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

    headerContainer: {
        backgroundColor: '#589F6F',
        height: 265,
        width: '100%',
        flexDirection: 'row',
        marginBottom: -26,
    },

    buttonContainer: {
        flexDirection: 'row',
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    title: {
        position: 'absolute',
        top: 168,
        left: 0,
        right: 0,
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 34,
        textAlign: 'center',
        textShadowColor: '#000',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 10
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    optionTitle: {
        fontSize: 16,
        marginTop: 13,
        marginBottom: 13,
        paddingLeft: 20,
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
        paddingVertical: 0,
        paddingHorizontal: 20,
    },

    flashMessage: {
        backgroundColor: "#333333"
    },

    chatIcon: {
        height: 25,
        width: 25,
        alignItems: 'center',
        justifyContent: 'center',
    }
});