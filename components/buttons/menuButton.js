import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";
import Svg, {Path} from 'react-native-svg';

const MenuButton = ({ onPress, title, icon }) => {
    return <TouchableOpacity onPress={onPress} style={styles.appButtonContainer}>
        {icon}
        <Text style={styles.appButtonText}>{title}</Text>
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: '25%', //20
        height: 60,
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
});

export default MenuButton