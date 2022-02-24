import React from 'react';
import { StyleSheet, View, Text, Appearance as Appr} from 'react-native'

const ParticipantListItem = (item) => {
    return <View>
        <Text style={styles.participantText}>{`${item.name} ${item.surname}`}</Text>
    </View>
}

const styles = StyleSheet.create({
    participantText: {
        width: "100%",
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    }
});

export default ParticipantListItem