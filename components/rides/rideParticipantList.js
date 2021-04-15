import React from 'react';
import { StyleSheet, View, Text} from 'react-native'
import i18n from '../../i18n'

const ParticipantListItem = (item) => {
    return <View>
        <Text style={styles.participantText}>{`${item.name} ${item.surname}`}</Text>
    </View>
}

const styles = StyleSheet.create({
    participantText: {
        width: "100%",
        paddingVertical: 10,
        paddingHorizontal: 20
    }
});

export default ParticipantListItem