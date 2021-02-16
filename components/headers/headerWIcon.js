import React from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import BackBtn from '../buttons/backButton'
import Svg, { Path, Circle } from 'react-native-svg';

const Header = ({ navigation, title, icon, passToPrevious }) => {
    return <View style={styles.container}>
        <BackBtn onPress={() => {
            passToPrevious == undefined ? navigation.goBack() :
            navigation.navigate('Home', passToPrevious);
        }} />
        <View style={styles.iconView}>
            <Svg style={styles.icon}
                viewBox="0 0 477.875 477.875"
                fill="#fff"
            >
                <Path d={icon} />
            </Svg>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Svg style={styles.circle}>
            <Circle cx="23" cy="160" r="350" stroke="#6C9F87" strokeWidth="2px" fill="#94C1AC" />
        </Svg>
        <View style={styles.radiusMaker}></View>
    </View>
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#589F6F',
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
        height: 21,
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

    icon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default Header