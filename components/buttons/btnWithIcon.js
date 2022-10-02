import React from 'react';
import { StyleSheet, TouchableOpacity } from "react-native";

const Button = ({ onPress, icon, style }) => {
    return <TouchableOpacity
        onPress={onPress} style={[styles.appButtonContainer, style]}
    >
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
    }
});

export default Button