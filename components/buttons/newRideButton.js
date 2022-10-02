import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";
import PlusIcon from '../../icons/plus_bold';
import CheckIcon from '../../icons/check'
const NewRideButton = ({ onPress, member, style }) => {
    return <TouchableOpacity 
        onPress={onPress} 
        style={[styles.appButtonContainer, style, {backgroundColor: member ? '#fff' : '#589D6F'}]}>
        {
            member ? <CheckIcon style={styles.icon} fill={"#589D6F"} /> : <PlusIcon style={styles.icon} fill={"#fff"} />
        }
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#589D6F',
        borderRadius: 20
    },
    appButtonText: {
        fontSize: 14,
        color: "#fff",
        fontWeight: "normal",
        alignSelf: "center",
        textTransform: "uppercase"
    },

    icon: {
        height: 20,
        width: 20,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default NewRideButton