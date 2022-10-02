import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";

const MenuButton = ({ onPress, title, icon, disabled }) => {
    return <TouchableOpacity 
        onPress={onPress} 
        style={styles.appButtonContainer}
        disabled={disabled}>
        {icon}
        <Text 
            style={disabled ? [styles.appButtonText, { color: "#828282" }] : styles.appButtonText}>
            {title}
        </Text>
        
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
        fontSize: 12,
        color: "#fff",
        fontWeight: "normal",
        alignSelf: "center",
        textTransform: "uppercase"
    },
});

export default MenuButton