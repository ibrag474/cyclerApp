import AsyncStorage from '@react-native-async-storage/async-storage'

class TimeConverter {
    constructor(use24) {
        this.use24 = use24
    }

    static async init() {
        const use24 =
            JSON.parse(await AsyncStorage.getItem('settings')).use24Hour
        return new TimeConverter(use24)
    }

    getHour(hours) {
        this.hours = hours
        if (!this.use24) {
            return (hours % 12) || 12
        } else {
            return hours
        }
    }

    getDayPart(hours) {
        let dayPart = ""
        if (!this.use24) {
            if (hours === undefined) {
                if (this.hours > 12) dayPart = "PM"
                else dayPart = "AM"
            } else {
                if (hours > 12) dayPart = "PM"
                else dayPart = "AM"
            }
        }
        return dayPart
    }

}

export default TimeConverter