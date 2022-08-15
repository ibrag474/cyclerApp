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

    return [<View style={{ width: "100%", height: 100 }}></View>,
    <View style={[styles.container, isOptionsVisible ? { zIndex: 3} : null]}>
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

    </View>]
}

const appleTitleTop = Device.deviceYearClass >= 2017 ? 51 : 48
const appleHeaderTop = Device.deviceYearClass >= 2017 ? 10 : 0

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        height: "auto",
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
        position: "absolute",
        top: Device.manufacturer == "Apple" ? appleTitleTop + 4 : 52,
        right: "5%",
        marginStart: 5,
        width: 36,
        height: 36,
        backgroundColor: "#fff",
        borderColor: "#000",
        borderWidth: 1,
        borderRadius: 5
    },

    optionsView: {
        position: "absolute",
        top: Device.manufacturer == "Apple" ? appleTitleTop + 44 : 92,
        backgroundColor: "#fff",
        borderRadius: 10,
        right: 20,
        zIndex: 3,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 3,
        shadowOpacity: 0.3,
        elevation: 1
    }
});

export default Header