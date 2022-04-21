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

const Header = ({ navigation, title }) => {
    return <View>
        <View style={styles.container}>
            <BackBtn onPress={() => navigation.goBack()} />
            <Text style={styles.title}>{title}</Text>
            <Svg style={styles.circle}>
                <Circle 
                    cx="50" 
                    cy="100" 
                    r="300" 
                    stroke={svgCircleColors.stroke} 
                    strokeWidth="2px" 
                    fill={svgCircleColors.fill} />
            </Svg>
            <View style={styles.radiusMaker}></View>
        </View>
    </View>

}

const appleTitleTop = Device.deviceYearClass >= 2017 ? 51 : 48

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#589F6F',
        height: 150,
        width: '100%',
        flexDirection: 'row',
    },

    title: {
        position: 'absolute',
        top: Device.manufacturer == "Apple" ? appleTitleTop : 48,
        left: 0,
        right: 0,
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 34,
        textAlign: 'center',
        textShadowColor: '#000',
        textShadowOffset: {width: 0, height: 1},
        textShadowRadius: 10
    },

    radiusMaker: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 15,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    circle: {
        position: 'absolute',
        right: '5%',
        zIndex: -1,
    },
});

export default Header