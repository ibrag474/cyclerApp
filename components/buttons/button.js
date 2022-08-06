import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";

const Button = ({ onPress, title, style, textStyle }) => {
    return <TouchableOpacity onPress={onPress} style={[styles.appButtonContainer, style]}>
        <Text style={[styles.appButtonText, textStyle]}>{title}</Text>
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: 150,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#589D6F',
        borderRadius: 15,
        elevation: 2
    },
    appButtonText: {
        fontSize: 16,
        color: "#fff",
        fontWeight: "normal",
    }
});

export default Button