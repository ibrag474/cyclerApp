import React from 'react'
import { StyleSheet, View, Text, Appearance as Appr, Share } from 'react-native'
import CloseableModal from '../CloseableModal'
import { BASE_URL } from '@env'
import Button from '../../buttons/button'
import i18n from '../../../i18n'
import amp from '../../../utils/analyticsAmplitude'

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

export default class ShareRideModal extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        let modalView = <View style={styles.modalView}>
            <View style={styles.modalHeader}>
                <Text style={styles.title}>{i18n.t("shareRideModalTitle")}</Text>
            </View>
            <Text style={styles.questionText}>{i18n.t("shareRideModalText")}</Text>
            <View style={{ flexDirection: "column", alignItems: "center" }}>
                <Button
                    style={[styles.button, { marginBottom: 10 }]}
                    title={i18n.t("share")}
                    onPress={async () => {
                        let share
                        amp.track('SHARE_NEW_RIDE_CLICKED')
                        Platform.OS === "ios" ?
                            share = await Share.share({
                                url: `${BASE_URL}share?id=${this.props.newRideId}`,
                                message: i18n.t("shareRideMessage",
                                    {
                                        date: `${months[new Date(this.props.date).getMonth()]}`
                                            + ` ${new Date(this.props.date).getDate()}`
                                    })
                            }) :
                            share = await Share.share({
                                message: `${BASE_URL}share?id=${this.props.newRideId}`
                            })
                        if (share.action === "sharedAction")
                            this.props.onClose()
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