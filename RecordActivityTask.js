import { postActivity } from "./api/organizationsApi"
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getNetworkStateAsync } from 'expo-network'

const upload = async () => {
    let queue = await AsyncStorage.getItem("recordedActivities")
    if (queue !== null) {
        queue = JSON.parse(queue)
        console.log("aaa", queue)
        queue = queue.filter(a => a.complete)
        if (queue.length > 0) {
            const promises = queue.map(a => new Promise((resolve, reject) => {
                postActivity(a)
                    .then(res => {
                        if (res.status == "recorded") {
                            a.uploaded = true
                            resolve()
                        }
                    })
                    .catch(err => { 
                        //console.log(err.response.data.error.code)
                        if (err.response.data.error.code == "distanceZero") {
                            a.uploaded = true
                            resolve()
                        } else {
                            reject() 
                        }
                    })
            }))
            await Promise.all(promises)
            AsyncStorage.setItem(
                "recordedActivities",
                JSON.stringify(queue.filter(a => !a.uploaded))
            )
        }
    }
}
const recordActivity = async (taskData) => {
    const time = taskData.transitionTime.split(":")
    const date = new Date().setHours(time[0], time[1], time[2])

    const addToUploadQueue = async () => {
        let queue = await AsyncStorage.getItem("recordedActivities")
        if (queue !== null) {
            queue = JSON.parse(queue)
        } else {
            queue = Array()
        }

        if (taskData.transitionType == "ENTER") {
            let activity = {
                startDate: date, startLat: taskData.transitionLat, startLon: taskData.transitionLon
            }
            queue.push(activity)
            await AsyncStorage.setItem("recordedActivities", JSON.stringify(queue))
        } else {
            const index = queue.findIndex(a => a.finishDate == undefined)
            if (index != -1) {
                let unfinishedActivity = queue[index]
                unfinishedActivity.finishDate = date
                unfinishedActivity.finishLat = taskData.transitionLat
                unfinishedActivity.finishLon = taskData.transitionLon
                unfinishedActivity.complete = true
                queue[index] = unfinishedActivity
                await AsyncStorage.setItem("recordedActivities", JSON.stringify(queue))
            }
        }
    }

    //taskData.activityType check added to filter out other types for testing 
    if (taskData.activityType === "ON_BICYCLE") {
        await addToUploadQueue()
        const networkState = await getNetworkStateAsync()
        if (networkState.isConnected) {
            upload()
        }
    }
}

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
    /*await recordActivity({
        "activityType": "WALKING",
        "transitionLat": 54.5671646,
        "transitionLon": 25.1691153,
        "transitionTime": "23:01:14",
        "transitionType": "ENTER",
    })
    await recordActivity({
        "activityType": "WALKING",
        "transitionLat": 54.5671646,
        "transitionLon": 25.1991153,
        "transitionTime": "23:02:14",
        "transitionType": "EXIT",
    })*/
    console.log(taskData)

    if (taskData.event == "internetAvailable") {
        await upload()
    } else if (taskData.event == "recordActivity") {
        await recordActivity(taskData)
    }


}