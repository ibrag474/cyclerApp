import React from 'react';
import { StyleSheet, View, Text, Appearance as Appr, 
    TouchableNativeFeedback } from 'react-native'

const ParticipantListItem = (item, navigation) => {
    return <TouchableNativeFeedback
        onPress={() => {
            navigation.navigate("Account", { userid: item.id })
        }}
        background={TouchableNativeFeedback.Ripple('#707070', true)}
    >
        <View style={styles.container}>
            <Text style={styles.participantText}>{`${item.name} ${item.surname}`}</Text>
        </View>
    </TouchableNativeFeedback>
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#E0E0E0",
        borderRadius: 25,
        margin: 5
    },

    participantText: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    }
});

export default ParticipantListItem