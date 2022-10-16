
import React from 'react'
import {
    StyleSheet, View, Text, TouchableNativeFeedback, BackHandler, Alert,
    Appearance as Appr, Image
} from 'react-native'
import i18n from "../../../i18n"

export default class ChooseUserTypeScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.handleBackButton);
        this.navigation.addListener("beforeRemove", (e) => {
            if (e.data.action.payload.name !== "Login")
                e.preventDefault()
        })
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.handleBackButton);
        this.navigation.removeListener("beforeRemove")
    }

    handleBackButton() {
        Alert.alert(
            i18n.t("exitDialogTitle"),
            i18n.t("exitDialogMsg"),
            [
                { text: i18n.t("no"), onPress: () => { }, style: 'cancel' },
                { text: i18n.t("yes"), onPress: () => BackHandler.exitApp() },
            ],
            { cancelable: false }
        )
        return true;
    }

    render() {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Image
                        source={require("../../../images/registration1.png")}
                        style={{ height: "100%" }}
                    />
                </View>
                <Text style={styles.headerTitle}>
                    {i18n.t("regPage0Header")}
                </Text>
                <TouchableNativeFeedback
                    onPress={() => {
                        this.navigation.navigate('GetStarted', { userType: "business" })
                    }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>
                            {i18n.t("imBussinessUser")}
                        </Text>
                    </View>
                </TouchableNativeFeedback>
                <TouchableNativeFeedback
                    onPress={() => {
                        this.navigation.navigate('GetStarted', { userType: "individual" })
                    }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>
                            {i18n.t("imIndividualUser")}
                        </Text>
                    </View>
                </TouchableNativeFeedback>
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#ffffff" : "#808080",
        height: '100%',
        width: '100%',
        alignItems: "center"
    },

    header: {
        width: '100%',
        height: "50%",
        backgroundColor: "#2c5238",
        alignItems: "center"
    },

    headerIcon: {
        marginTop: 40,
        width: 200,
        height: 252
    },

    headerTitle: {
        width: '80%',
        textAlign: 'center',
        fontSize: 27,
        fontWeight: 'bold',
        color: '#589F6F',
        marginVertical: "8%"
    },

    headerText: {
        width: '80%',
        height: "10%",
        textAlign: 'center',
        fontSize: 20,
        color: '#000',
        marginBottom: "6%"
    },

    button: {
        flexDirection: 'row',
        width: '80%',
        minHeight: 60,
        borderRadius: 10,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2a2a2a",
        marginTop: "3%",
        alignItems: "center"
    },

    buttonTitle: {
        color: Appr.getColorScheme() === "light" ? "#fff" : "#fff",
        fontSize: 20,
        textAlign: 'center',
        padding: 10,
        width: '100%'
    }
});