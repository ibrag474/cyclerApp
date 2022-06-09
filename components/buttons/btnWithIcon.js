import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";

const Button = ({ onPress, icon, style, textStyle }) => {
    return <TouchableOpacity onPress={onPress} style={[styles.appButtonContainer, style]}>
        {icon}
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: 150,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#589D6F',
        borderRadius: 25
    },
    appButtonText: {
        fontSize: 16,
        color: "#fff",
        fontWeight: "normal",
    }
});

export default Button