import RideScreen from "../ride/rideScreen"
import { getRide } from "../../../api/guestApi"
import * as Location from 'expo-location'
import i18n from "../../../i18n"

export default class GuestRideScreen extends RideScreen {
    async componentDidMount() {
        let { coords } = await Location.getLastKnownPositionAsync()
            .catch(err => {
                alert(i18n.t("getLocationErr"))
            })
        getRide({ coords: coords, id: this.props.route.params.rideId })
            .then(res => {
                this.updatePrefs(res)
                this.setState({
                    jLBtnTitle: res.status !== 'n' ? i18n.t("leaveRide") : i18n.t("joinRide")
                })
            })
            .catch(err => {
                console.log(err)
                alert(err.message)
            })
    }
}