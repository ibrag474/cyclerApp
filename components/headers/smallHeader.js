import React from 'react';
import { StyleSheet, Text, View, Appearance as Appr } from 'react-native';
import BackBtn from '../buttons/backButton'
import * as Device from 'expo-device';

const colorScheme = Appr.getColorScheme()

const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

const Header = ({ navigation, title, onBack }) => {
    return <View>
        <View style={styles.container}>
            <BackBtn onPress={() => {
                if (navigation != undefined) {
                    navigation.goBack()
                } else {
                    onBack()
                }
            }} />
            <Text style={styles.title}>{title}</Text>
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

    title: {
        marginTop: Device.manufacturer == "Apple" ? appleTitleTop : 48,
        marginLeft: 80,
        fontSize: 30,
    }
});

export default Header