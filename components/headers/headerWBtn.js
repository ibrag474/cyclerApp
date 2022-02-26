import React from 'react';
import { StyleSheet, View, Appearance as Appr } from 'react-native';
import BackBtn from '../buttons/backButton'
import Svg, { Circle } from 'react-native-svg';
import Button from '../buttons/button'

const colorScheme = Appr.getColorScheme()
const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

const Header = ({ navigation, title, icon, onPress, passToPrevious }) => {
    return <View style={styles.container}>
        <BackBtn onPress={() => {
            passToPrevious == undefined ? navigation.goBack() :
                navigation.navigate('Home', passToPrevious);
        }} />
        <View style={styles.iconView}>
            {icon}
        </View>
        <View style={{width: '100%', alignItems: "center"}}>
            <Button onPress={onPress} style={styles.title} title={title} />
        </View>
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

const styles = StyleSheet.create({
    container: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        height: 265,
        width: '100%',
        flexDirection: 'row',
        marginBottom: -26
    },

    title: {
        top: 168,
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

    iconView: {
        position: 'absolute',
        width: '100%',
        marginTop: 40,
        alignItems: 'center',
    },
});

export default Header