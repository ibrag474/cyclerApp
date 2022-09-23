import React from 'react';
import {
    StyleSheet, Platform, Appearance as Appr, 
    KeyboardAvoidingView
} from 'react-native';
import Header from "../../headers/smallHeader"
import i18n from "../../../i18n";
import LoginScreen from './loginScreen'
import LoginWithEmail from './loginWithEmail'


export default class EmailLoginScreen extends LoginScreen {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }


    render() {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <Header onBack={() => this.navigation.goBack()}
                    title={i18n.t("loginEmail")} />
                <LoginWithEmail handleTokens={this.handleTokens}
                    navigation={this.navigation} />
            </KeyboardAvoidingView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        height: '100%',
        width: '100%',
        backgroundColor: "#fff",
        alignItems: "center"
    },

    flatList: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    header: {
        width: '100%',
        height: 520,
        backgroundColor: Appr.getColorScheme() === "light" ? "#ffffff" : "#808080",
        alignItems: "center"
    },

    headerText: {
        position: 'absolute',
        width: '100%',
        textAlign: 'center',
        fontSize: 34,
        fontWeight: 'bold',
        color: '#589F6F',
        bottom: 15,
    },

    footerText: {
        width: '100%',
        textAlign: 'center',
        marginVertical: 20,
        paddingStart: 20,
        paddingEnd: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff",
        fontSize: 16
    },

    linkText: {
        fontWeight: "bold",
        color: "#589F6F",
        textDecorationLine: "underline"
    },

    listElement: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    },

});