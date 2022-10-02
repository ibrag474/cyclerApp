import AsyncStorage from '@react-native-async-storage/async-storage'

const metricToAny = {
    metric: {
        "speed": 1,
        "distance": 1000,
        "distanceKm": 1
    },
    imperial: {
        "speed": 1.60934,
        "distance": 1609.34,
        "distanceKm": 1.60934
    }
}

const anyToMetric = {
    speed: {
        "metric": 1,
        "imperial": 0.62137
    },
    distance: {
        "metric": 1,
        "imperial": 0.62137,
    }
}

const unitTitle = {
    metric: {
        "speed": "km/h",
        "distance": "km",
    },
    imperial: {
        "speed": "mph",
        "distance": "mi",
    }
}

class UnitConverter {
    constructor(measureSys) {
        this.measureSys = measureSys
    }

    static async init() {
        const measureSys =
            JSON.parse(await AsyncStorage.getItem('settings')).measureSystem || "metric"
        return new UnitConverter(measureSys)
    }

    convertToMetric(units, value) {
        return value / anyToMetric[units][this.measureSys]
    }

    getUnitTitle(key) {
        return unitTitle[this.measureSys][key]
    }

    convert(key, value) {
        const converted = (value / metricToAny[this.measureSys][key])
        if (Number.isInteger(converted)) {
            return converted
        } else {
            return converted.toFixed(1)
        }
    }

}

export default UnitConverter