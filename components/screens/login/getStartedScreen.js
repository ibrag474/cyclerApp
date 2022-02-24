import React from 'react';
import {
    StyleSheet, View, Text, TouchableNativeFeedback, BackHandler, Alert,
    Appearance as Appr
} from 'react-native';
import i18n from "../../../i18n";
import Svg, { Circle } from 'react-native-svg';
import Bicycler from '../../../icons/bicycler'

const colorScheme = Appr.getColorScheme()
const svgCircleColors = {
    fill: colorScheme === "light" ? "#94C1AC" : "#577366",
    stroke: colorScheme === "light" ? "#6C9F87" : "#537a68"
}

export default class GetStartedScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation;
    }

    componentDidMount() {
        BackHandler.addEventListener('hardwareBackPress', this.handleBackButton);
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

    render() {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Svg style={styles.circle}>
                        <Circle
                            cx="50"
                            cy="100"
                            r="300"
                            stroke={svgCircleColors.stroke}
                            strokeWidth="2px"
                            fill={svgCircleColors.fill} />
                    </Svg>
                    <Bicycler style={styles.headerIcon} />
                    <Text style={styles.headerTitle}>{i18n.t("startJourney")}</Text>
                    <Text style={styles.headerText}>{i18n.t("plan")}</Text>
                </View>
                <TouchableNativeFeedback
                    onPress={() => { this.navigation.replace('Login') }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{i18n.t("getStarted").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            </View >
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        height: '100%',
        width: '100%',
        alignItems: "center"
    },

    header: {
        width: '100%',
        height: "80%",
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        alignItems: "center"
    },

    headerIcon: {
        marginTop: 40,
        width: 200,
        height: 252
    },

    headerTitle: {
        position: 'absolute',
        width: '80%',
        textAlign: 'center',
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
        bottom: 130,
        textShadowColor: '#000',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 10
    },

    headerText: {
        position: 'absolute',
        width: '80%',
        textAlign: 'center',
        color: '#fff',
        bottom: 50,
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
        borderRadius: 25,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#2a2a2a",
        marginTop: 10,
        marginBottom: 10,
    },

    buttonTitle: {
        color: Appr.getColorScheme() === "light" ? "#589F6F" : "#fff",
        fontSize: 16,
        textAlign: 'center',
        marginTop: 13,
        width: '100%'
    },

    listElement: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },

    circle: {
        position: 'absolute',
        right: '5%',
        zIndex: -1,
    },
});