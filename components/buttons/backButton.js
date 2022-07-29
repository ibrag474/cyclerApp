import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";
import Svg, {Path} from 'react-native-svg';
import BackBtnIcon from '../../icons/back';
import * as Device from 'expo-device';

const BackButton = ({ onPress }) => {
    return <TouchableOpacity onPress={onPress} style={styles.appButtonContainer}>
        <BackBtnIcon style={styles.icon} />
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        position: "absolute",
        zIndex: 1,
        width: 60,
        height: 60,
        marginTop: 40,
        marginStart: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    appButtonText: {
        fontSize: 14,
        color: "#fff",
        fontWeight: "normal",
        alignSelf: "center",
        textTransform: "uppercase"
    },

    icon: {
        height: 36,
        width: 36,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default BackButton