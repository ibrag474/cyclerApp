import React from 'react';
import { StyleSheet, Text, View, Appearance as Appr } from 'react-native';
import BackBtn from '../buttons/backButton'
import * as Device from 'expo-device';
import TextTicker from 'react-native-text-ticker'
import Button from '../buttons/button'

const colorScheme = Appr.getColorScheme()

const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

const Header = ({ navigation, title, onBack, options }) => {
    const [isOptionsVisible, setOptionsVisible] = React.useState(false)

    return <View>
        <View style={styles.container}>
            <BackBtn onPress={() => {
                if (navigation != undefined) {
                    navigation.goBack()
                } else {
                    onBack()
                }
            }} />
            <View style={styles.titleView}>
                <TextTicker
                    style={{ fontSize: 30 }}
                    duration={7000}
                    loop
                    bounce
                    repeatSpacer={100}
                    marqueeDelay={1000}
                >
                    {title}
                </TextTicker>
            </View>
            {
                options != null ?
                    <Button
                        onPress={() => setOptionsVisible(!isOptionsVisible)}
                        title={"..."}
                        style={styles.optionsBtn}
                        textStyle={{ color: "#000", marginBottom: 10 }}
                    />
                    :
                    null
            }
            {
                isOptionsVisible ?
                    <View style={styles.optionsView}>
                        {options}
                    </View>
                    : null
            }

        </View>
    </View>

}

const appleTitleTop = Device.deviceYearClass >= 2017 ? 51 : 48
const appleHeaderTop = Device.deviceYearClass >= 2017 ? 10 : 0

const styles = StyleSheet.create({
    container: {
        height: 100,
        width: '100%',
        flexDirection: 'row',
        marginTop: Device.manufacturer >= "Apple" ? appleHeaderTop : 0
    },

    titleView: {
        marginTop: Device.manufacturer == "Apple" ? appleTitleTop : 48,
        width: "66%",
        marginLeft: 80,
    },

    optionsBtn: {
        marginTop: Device.manufacturer == "Apple" ? appleTitleTop + 4 : 52,
        marginStart: 5,
        width: 36,
        height: 36,
        backgroundColor: "#fff",
        borderColor: "#000",
        borderWidth: 1
    },

    optionsView: {
        position: "absolute",
        top: Device.manufacturer == "Apple" ? appleTitleTop + 44 : 92,
        right: 20,
        zIndex: 3
    }
});

export default Header