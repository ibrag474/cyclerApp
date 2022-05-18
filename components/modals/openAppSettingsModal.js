import React from 'react'
import { StyleSheet, View, Text, Appearance as Appr, Linking } from 'react-native'
import Constants from 'expo-constants'
import { startActivityAsync, ActivityAction } from 'expo-intent-launcher'
import CloseableModal from './CloseableModal'
import { BASE_URL } from '@env'
import Button from '../buttons/button'
import i18n from 'i18n-js'

export default class OpenAppSettingsModal extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        let modalView = <View style={styles.modalView}>
            <View style={styles.modalHeader}>
                <Text style={styles.title}>{i18n.t("openSettingsModalTitle")}</Text>
            </View>
            <Text style={styles.questionText}>
                { Platform.OS === 'ios' ? i18n.t("openSettingsModalIosText")
                : i18n.t("openSettingsModalAndroidText") }
            </Text>
            <View style={{ flexDirection: "column", alignItems: "center" }}>
                <Button
                    style={[styles.button, { marginBottom: 10 }]}
                    title={i18n.t("openSettingsModalBtn")}
                    onPress={async () => {
                        if (Platform.OS === 'ios') {
                            Linking.openURL("app-settings:")
                            this.props.onClose()
                        } else {
                            const pkg = Constants.manifest.releaseChannel
                                ? Constants.manifest.android.package
                                : 'host.exp.exponent'
                            startActivityAsync(
                                ActivityAction.APPLICATION_DETAILS_SETTINGS,
                                { data: 'package:' + pkg }
                            )
                                .then(() => this.props.onClose())
                                .catch(e => console.error(e))
                        }
                    }} />
                <Button
                    style={styles.laterBtn}
                    textStyle={{
                        color: "#000",
                        fontSize: 14,
                        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
                    }}
                    title={i18n.t("later")}
                    onPress={() => { this.props.onClose() }} />
            </View>
        </View>

        return (
            <CloseableModal
                visible={this.props.visible}
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }} >
                {modalView}
            </CloseableModal>
        )
    }
}

const styles = StyleSheet.create({
    viewWrapper: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.2)",
    },

    modalView: {
        position: "absolute",
        top: "35%",
        left: "10%",
        right: "10%",
        elevation: 5,
        width: '80%',
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        borderRadius: 7,
    },

    modalHeader: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        paddingVertical: 13,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        width: "100%"
    },

    questionText: {
        marginVertical: 20,
        paddingHorizontal: 20,
        textAlign: "center",
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    button: {
        width: 180,
        height: 40,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#3c6b4b",
    },

    laterBtn: {
        width: 80,
        height: 40,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        marginBottom: 10
    },

    space: {
        width: 10,
    },

    title: {
        textAlign: "center",
        fontSize: 24,
        color: "#fff"
    },
});