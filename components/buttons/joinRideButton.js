import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";
import PlusIcon from '../../icons/joinRidePlus';
import CheckIcon from '../../icons/check'
const JoinRideButton = ({ onPress, member }) => {
    return <TouchableOpacity 
        onPress={onPress} 
        style={[styles.appButtonContainer, {backgroundColor: member ? '#fff' : '#589D6F'}]}>
        {
            member ? <CheckIcon style={styles.icon} fill={"#589D6F"} /> : <PlusIcon style={styles.icon} fill={"#fff"} />
        }
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: 50,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#589D6F',
        borderRadius: 25
    },
    appButtonText: {
        fontSize: 14,
        color: "#fff",
        fontWeight: "normal",
        alignSelf: "center",
        textTransform: "uppercase"
    },

    icon: {
        height: 34,
        width: 34,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default JoinRideButton