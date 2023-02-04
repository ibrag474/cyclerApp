import { startStopActivity } from "./api/organizationsApi"
import AsyncStorage from '@react-native-async-storage/async-storage';

module.exports = async taskData => {
    /*
    Object {
        "activityType": "WALKING",
        "transitionLat": 54.5671646,
        "transitionLon": 25.1691153,
        "transitionTime": "00:13:14",
        "transitionType": "ENTER",
    }
    */
    console.log(taskData)
    //taskData.activityType check added to filter out other types for testing 
    if ((taskData.transitionType === "ENTER" || taskData.transitionType === "EXIT")
        && taskData.activityType === "WALKING") {
        startStopActivity(taskData.transitionLat, taskData.transitionLon)
            .then(res => {
                AsyncStorage.setItem(
                    "activityRecordingStatus",
                    res.code
                )
                this.setState({ activityRecordingStatus: res.code })
            })
            .catch(err => {

            })
    }
}