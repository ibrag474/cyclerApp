import { Alert, Keyboard, Appearance as Appr } from 'react-native'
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
        Keyboard.addListener("keyboardDidHide", this.handleKeyboardHide)
        this.setState({ 
            isImportFromBtnHidden: true,
            isRideSourceModalVisible: false,
            submitBtnTitle: i18n.t("editRideBtn")
        })
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                alert(i18n.t("getLocationErr"))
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
                alert(err.message)
            })
    }

    async handlePostRide() {
        if (!this.state.isCreateBtnClicked) {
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
                    this.navigation.navigate("Ride", {rideEdited: true})
                })
                .catch(err => {
                    this.setState({ isCreateBtnClicked: true })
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