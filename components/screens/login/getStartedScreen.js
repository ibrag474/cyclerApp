import React from 'react'
import {
    StyleSheet, View, Text, TouchableNativeFeedback, BackHandler, Alert,
    Appearance as Appr, Image
} from 'react-native'
import i18n from "../../../i18n"
import Svg, { Rect } from "react-native-svg"
import { Gesture, Directions, GestureDetector } from 'react-native-gesture-handler';

const images = [
    "",
    require("../../../images/registration2.png"),
    require("../../../images/registration3.png"),
    require("../../../images/registration4.png"),
]

const businessTitles = [
    i18n.t("regBussinessPage1Header"),
    i18n.t("regBussinessPage2Header"),
    i18n.t("regBussinessPage3Header")
]

const businessTexts = [
    i18n.t("regBussinessPage1Text"),
    i18n.t("regBussinessPage2Text"),
    i18n.t("regBussinessPage3Text")
]

const individualTitles = [
    i18n.t("regIndividualPage1Header"),
    i18n.t("regIndividualPage2Header"),
    i18n.t("regIndividualPage3Header")
]

const individualTexts = [
    i18n.t("regIndividualPage1Text"),
    i18n.t("regIndividualPage2Text"),
    i18n.t("regIndividualPage3Text")
]

const userType = {
    business: {
        titles: businessTitles,
        texts: businessTexts
    },
    individual: {
        titles: individualTitles,
        texts: individualTexts
    }
}

export default class GetStartedScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.leftFlingGesture = Gesture.Fling()
            .direction(Directions.LEFT)
            .onEnd((e) => {
                if (this.state.page < 4)
                    this.setState({ page: this.state.page + 1 })
            })
        this.rightFlingGesture = Gesture.Fling()
            .direction(Directions.RIGHT)
            .onEnd((e) => {
                if (this.state.page > 1)
                    this.setState({ page: this.state.page - 1 })
            })
        this.state = { page: 1, userType: this.props.route.params.userType }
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
            <GestureDetector gesture={this.rightFlingGesture}>
                <GestureDetector gesture={this.leftFlingGesture}>
                    <View style={styles.container}>
                        <View style={styles.header}>
                            <Image
                                source={images[this.state.page]}
                                style={{ height: "100%" }}
                            />
                        </View>
                        <Text style={styles.headerTitle}>
                            {userType[this.state.userType].titles[this.state.page - 1]}
                        </Text>
                        <Text style={styles.headerText}>
                            {userType[this.state.userType].texts[this.state.page - 1]}
                        </Text>
                        <Svg height="30px" width="80%" viewBox="0 0 450 80">
                            <Rect
                                x="65"
                                y="2"
                                width="100"
                                height="25"
                                stroke="#589F6F"
                                strokeWidth="5"
                                fill={this.state.page == 1 ? "#589F6F" : "#FFF"}
                            />
                            <Rect
                                x="175"
                                y="2"
                                width="100"
                                height="25"
                                stroke="#589F6F"
                                strokeWidth="5"
                                fill={this.state.page == 2 ? "#589F6F" : "#FFF"}
                            />
                            <Rect
                                x="285"
                                y="2"
                                width="100"
                                height="25"
                                stroke="#589F6F"
                                strokeWidth="5"
                                fill={this.state.page == 3 ? "#589F6F" : "#FFF"}
                            />
                        </Svg>
                        <TouchableNativeFeedback
                            onPress={() => {
                                if (this.state.page < 3) {
                                    this.setState({ page: this.state.page + 1 })
                                } else {
                                    this.navigation.replace('Login')
                                }
                            }}
                        >
                            <View style={styles.button}>
                                <Text style={styles.buttonTitle}>
                                    {
                                        this.state.page < 3 ?
                                            i18n.t("next").toUpperCase()
                                            : i18n.t("getStarted").toUpperCase()
                                    }
                                </Text>
                            </View>
                        </TouchableNativeFeedback>
                    </View>
                </GestureDetector>
            </GestureDetector>
        );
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

    footerText: {
        width: '100%',
        opacity: 0.5,
        textAlign: 'center',
        marginTop: 10,
        paddingStart: 20000,
        paddingEnd: 20,
    },

    radiusMaker: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 21,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    button: {
        flexDirection: 'row',
        width: '80%',
        height: 50,
        borderRadius: 10,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2a2a2a",
        marginTop: "3%"
    },

    buttonTitle: {
        color: Appr.getColorScheme() === "light" ? "#fff" : "#fff",
        fontSize: 16,
        textAlign: 'center',
        marginTop: 13,
        width: '100%'
    }
});