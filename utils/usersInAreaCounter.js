import { getUserCountInArea } from "../api/userApi";
import AsyncStorage from "@react-native-async-storage/async-storage";

const getNearbyUserNumber = async ({ latitude, longitude }) => {
    const promise = new Promise(async (resolve, reject) => {
        function get() {
            getUserCountInArea(latitude, longitude)
                .then(res => {
                    AsyncStorage.setItem(
                        "usersInArea",
                        JSON.stringify(
                            { usersInArea: res.users_in_area, timestamp: Math.floor(Date.now() / 1000) }
                        ))
                    resolve(res.users_in_area)
                })
                .catch(err => {
                    console.log(err)
                    reject()
                })
        }

        let data = await AsyncStorage.getItem("usersInArea")
        data = JSON.parse(data)
        if (data != null) {
            if ((Math.floor(Date.now() / 1000) - data.timestamp) < 86400) {
                resolve(data.usersInArea)
            } else {
                get()
            }
        } else {
            get()
        }
    })
    return promise
}

export default getNearbyUserNumber
