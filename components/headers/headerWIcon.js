import React from 'react';
import { StyleSheet, Text, View, Appearance as Appr } from 'react-native';
import BackBtn from '../buttons/backButton'
import Svg, { Circle } from 'react-native-svg';
import * as Device from 'expo-device';

const colorScheme = Appr.getColorScheme()

const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

const Header = ({ navigation, title, icon, passToPrevious }) => {
    return <View style={styles.container}>
        <BackBtn onPress={() => {
            passToPrevious == undefined ? navigation.goBack() :
                navigation.navigate('Home', passToPrevious);
        }} />
        <View style={styles.iconView}>
            {icon}
        </View>
        <Text style={styles.title}>{title}</Text>
        <Svg style={styles.circle}>
            <Circle 
            cx="23" 
            cy="160" 
            r="350" 
            stroke={svgCircleColors.stroke} 
            strokeWidth="2px" 
            fill={svgCircleColors.fill} />
        </Svg>
        <View style={styles.radiusMaker}></View>
    </View>
}

const appleIconMarginBottom = Device.deviceYearClass >= 2017 ? 50 : 40

const styles = StyleSheet.create({
    container: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        height: 265,
        width: '100%',
        flexDirection: 'row',
        marginBottom: -26
    },

    title: {
        position: 'absolute',
        top: 168,
        left: 0,
        right: 0,
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 34,
        textAlign: 'center',
        textShadowColor: '#000',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 10
    },

    radiusMaker: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 15,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    circle: {
        position: 'absolute',
        right: '5%',
        zIndex: -1,
    },

    iconView: {
        position: 'absolute',
        width: '100%',
        marginTop: Device.manufacturer == "Apple" ? appleIconMarginBottom : 40,
        alignItems: 'center',
    },
});

export default Header