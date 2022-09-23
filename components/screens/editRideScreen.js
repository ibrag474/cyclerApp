import { Alert, Keyboard } from 'react-native'
import NewRideScreen from './newRide/newRideScreen'
import i18n from "../../i18n";
import { getRide, editRide } from '../../api/ridesApi'
import * as Location from 'expo-location'
import UnitConverter from '../../utils/UnitConverter'
import TimeConverter from '../../utils/TimeConverter'

export default class EditRideScreen extends NewRideScreen {
    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.tc = await new TimeConverter.init()
        this.setState({ ucInit: true })
        this.keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", this.handleKeyboardHide)
        this.setState({
            isImportFromBtnHidden: true,
            isRideSourceModalVisible: false,
            screenTitle: i18n.t("editRideBtn")
        })
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                Alert.alert(i18n.t("error"), i18n.t("getLocationErr"))
            })


        getRide({ coords: coords, id: this.props.route.params.rideId })
            .then(res => {
                res.participant_limit = res.participant_limit.toString()
                res.date = new Date(res.date)
                res.time = new Date(res.date)
                this.setState({ ride: res })
            })
            .catch(err => {
                console.log(err)
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    async askEditConfirmation() {
        const promise = await new Promise((resolve) => {
            let msg = `${i18n.t("confirmEdit")}\n`
            this.state.changes.forEach(change => {
                if (change === "avg_speed") change = "rideSpeed"
                else if (change === "start_lat") change = "startPoint"
                else if (change === "start_lon") change = "startPoint"
                else if (change === "title") change = "rideName"
                else if (change === "group_type") change = "groupType"
                else if (change === "ride_type") change = "rideType"
                else if (change === "bike_type") change = "prefBikeType"
                else if (change === "comment") change = "comments"
                else if (change === "difficulty") change = "rideDifficulty"
                msg += `- ${i18n.t(change)}\n `
            })
            Alert.alert(
                i18n.t("info"),
                msg,
                [
                    {
                        text: i18n.t("cancel"),
                        onPress: () => resolve(false),
                        style: "cancel"
                    },
                    { text: i18n.t("confirm"), onPress: () => resolve(true) }
                ]
            )
        })
        return promise
    }

    async handlePostRide() {
        if (!this.state.isCreateBtnClicked 
            && await this.askEditConfirmation()) {
            this.setState({ isCreateBtnClicked: true })
            let { coords } = await Location.getLastKnownPositionAsync()
                .catch(err => {
                    Alert.alert(i18n.t("getLocationErr"))
                })
            let state = this.state.ride
            state.lat = coords.latitude
            state.lon = coords.longitude
            editRide(state)
                .then(res => {
                    this.navigation.navigate("Ride", { 
                        rideEdited: true, 
                        rideId: this.props.route.params.rideId 
                    })
                })
                .catch(err => {
                    this.setState({ isCreateBtnClicked: false })
                    console.log(err)
                    if (err.code === "startTooFar") {
                        Alert.alert(i18n.t("error"), i18n.t("startTooFarErr"))
                    } else {
                        Alert.alert(err.message)
                    }
                })
        }
    }

    openMap() {
        this.navigation.navigate("Map", {
            start_lat: this.state.ride.start_lat,
            start_lng: this.state.ride.start_lon,
            screen: "EditRide"
        })
    }
}