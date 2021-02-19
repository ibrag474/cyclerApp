import React from 'react';
import { StyleSheet, View} from 'react-native';
import BackBtn from '../buttons/backButton'
import Svg, { Path, Circle } from 'react-native-svg';
import Button from '../buttons/button'

const Header = ({ navigation, title, icon, onPress }) => {
    return <View style={styles.container}>
        <BackBtn onPress={() => {
            navigation.goBack()
        }} />
        <View style={styles.iconView}>
            <Svg style={styles.icon}
                viewBox="0 0 477.875 477.875"
                fill="#fff"
            >
                <Path d={icon} />
            </Svg>
        </View>
        <View style={{width: '100%', alignItems: "center"}}>
            <Button onPress={onPress} style={styles.title} title={title} />
        </View>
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
        top: 168,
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