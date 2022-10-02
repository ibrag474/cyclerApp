import React from 'react'
import {
    StyleSheet, View, Alert, Text,
} from 'react-native'
import i18n from "../../../i18n"
import { joinOrganization } from "../../../api/organizationsApi"

const JoinOrganizationScreen = (props) => {
    React.useEffect(() => {
        const token = props.route.params.token
        joinOrganization(token)
            .then(res => {
                Alert.alert(
                    i18n.t("info"),
                    res.message,
                    [
                      { text: "OK", onPress: () => props.navigation.replace("Home") }
                    ]
                  );
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
                props.navigation.replace("Home")
            })
    })

    return (
        <View style={{ backgroundColor: "#FFF" }}>
            <View style={styles.container}>
                <Text
                    style={{ fontSize: 24, marginTop: "37%", textAlign: "center" }}
                >Joining organization...</Text>
            </View>
        </View>

    )
}

export default JoinOrganizationScreen

const styles = StyleSheet.create({
    container: {
        height: "100%",
        width: "100%",
        paddingHorizontal: 20,
        backgroundColor: "#fff"
    },
})