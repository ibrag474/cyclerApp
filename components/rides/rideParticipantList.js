import React from 'react';
import {
    StyleSheet, View, Text, Appearance as Appr,
    TouchableNativeFeedback
} from 'react-native'
import Medal from "../../icons/medal"

const ParticipantListItem = (item, navigation) => {
    let awards = []
    if (item.created_rides > 10) awards.push(<Medal fill={"#CD7F32"} />)
    if (item.created_rides > 50) awards.push(<Medal fill={"#C0C0C0"} />)
    if (item.created_rides > 100) awards.push(<Medal fill={"#D4AF37"} />)
    return <TouchableNativeFeedback
        onPress={() => {
            navigation.navigate("Account", { userid: item.id })
        }}
        background={TouchableNativeFeedback.Ripple('#707070', true)}
    >
        <View style={styles.container}>
            <Text style={styles.participantText}>{`${item.name} ${item.surname}`}</Text>
            {
                awards.length > 0 ? <View style={styles.medalContainer}>
                    {awards.map(a => a)}
                </View> : null
            }
        </View>
    </TouchableNativeFeedback>
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        backgroundColor: "#589D6F",
        borderRadius: 25,
        margin: 5
    },

    medalContainer: {
        flexDirection: "row",
        marginTop: 11,
        marginLeft: -10,
        marginRight: 20
    },

    participantText: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        color: "#fff"
    }
});

export default ParticipantListItem