import AsyncStorage from '@react-native-async-storage/async-storage'

const apiResModels = {
    nearbyRides: {
        metric: {
            "avg_speed": 1,
            "distance": 1000,
            "from_me": 1000
        },
        imperial: {
            "avg_speed": 1.60934,
            "distance": 1609.34,
            "from_me": 1609.34
        }
    },

}

export const convertMeters = async (model, data) => {
    const measureSys =
        JSON.parse(await AsyncStorage.getItem('settings')).measureSystem || "metric"
    let convertedDataArray = data
    convertedDataArray.forEach(d => {
        console.log(d)
        for (const [key, value] of Object.entries(apiResModels[model][measureSys])) {
            d[key] = d[key] / value
            console.log(key)
            console.log(d[key])
        }
    })
    return convertedDataArray
}