import React from 'react'
import {
    StyleSheet, View, Text, TouchableNativeFeedback, BackHandler, Alert,
    Appearance as Appr, Image, Platform
} from 'react-native'
import i18n from "../../../i18n"
import locationPermission from "../../../utils/locationPermission"
import { checkLocationPermission } from "../../../utils/locationPermission"

export default class AllowLocationScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = { countDown: 5 }
    }

    async componentDidMount() {
        if (await checkLocationPermission()) {
            this.navigation.replace("Home")
        } else {
            this.startCountDown()
            BackHandler.addEventListener('hardwareBackPress', this.handleBackButton);
        }
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.handleBackButton);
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

    startCountDown() {
        for (let i = 1; i <= 5; i++) {
            setTimeout(() => {
                this.setState({ countDown: this.state.countDown - 1 })
            }, i * 1000);
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Image
                        source={require("../../../images/location.png")}
                        style={{ height: "100%" }}
                    />
                </View>
                <Text style={styles.headerTitle}>
                    {i18n.t("allowLocation")}
                </Text>
                <Text style={[styles.headerText, { textAlign: "center", marginBottom: 20 }]}>
                    {i18n.t("geolocationPermissionDescription")}
                </Text>
                <TouchableNativeFeedback
                    onPress={async () => {
                        if (this.state.countDown == 0) {
                            if (await locationPermission())
                                this.navigation.replace("Home")
                        }
                    }}
                >
                    <View
                        style={[
                            styles.button,
                            this.state.countDown > 0 ? { backgroundColor: "#808080" } : null
                        ]}
                    >
                        <Text style={styles.buttonTitle}>
                            {`${i18n.t("allow").toUpperCase()} `}
                            {this.state.countDown > 0 ? `(${this.state.countDown}s)` : null}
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
        height: "40%",
        backgroundColor: "#2c5238",
        alignItems: "center"
    },

    headerIcon: {
        marginTop: 40,
        width: 200,
        height: 252
    },

    instructionsView: {
        width: "80%",
        flexDirection: "row",
        justifyContent: "center"
    },

    instructionsValue: {
        fontSize: 20,
        color: "#589F6F",
        textAlign: "right",
        fontWeight: "bold"
    },

    headerTitle: {
        width: '80%',
        textAlign: 'center',
        fontSize: 27,
        fontWeight: 'bold',
        color: '#589F6F',
        marginTop: 20,
        marginBottom: 15
    },

    headerText: {
        width: '85%',
        textAlign: 'left',
        fontSize: 20,
        color: '#000'
    },

    button: {
        flexDirection: 'row',
        width: '80%',
        height: 50,
        borderRadius: 10,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2a2a2a",
        marginTop: "10%"
    },

    buttonTitle: {
        color: Appr.getColorScheme() === "light" ? "#fff" : "#fff",
        fontSize: 16,
        textAlign: 'center',
        marginTop: 13,
        width: '100%'
    }
});