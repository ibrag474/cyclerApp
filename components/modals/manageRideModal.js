import React from 'react';
import Button from '../buttons/button';
import { StyleSheet, View, Text, Appearance as Appr } from 'react-native';
import CloseableModal from './CloseableModal';
import i18n from "../../i18n";

export default class ManageRideModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.onSubmit
        this.props.onClose
        this.props.title
        this.props.message
        */
    }

    render() {
        return (
            <CloseableModal visible={this.props.visible}
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }}>
                <View style={styles.modalView}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.title}>{this.props.title}</Text>
                    </View>
                    <Text style={styles.message}>{this.props.message}</Text>
                    <View style={styles.buttonView}>
                        <Button
                            style={styles.button}
                            textStyle={{ fontSize: 14 }}
                            title={i18n.t("copy")}
                            onPress={() => { this.props.onCopy() }} />
                        <View style={styles.space}></View>
                        <Button
                            style={styles.button}
                            textStyle={{ fontSize: 14 }}
                            title={i18n.t("delete")}
                            onPress={() => { this.props.onDelete() }} />
                        <View style={styles.space}></View>
                        <Button
                            style={styles.button}
                            textStyle={{ fontSize: 14 }}
                            title={i18n.t("cancel")}
                            onPress={() => { this.props.onClose() }} />
                    </View>
                </View>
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
        alignItems: "center",
        position: "absolute",
        top: "35%",
        left: "10%",
        right: "10%",
        elevation: 5,
        height: 180,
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

    title: {
        textAlign: "center",
        fontSize: 24,
        color: "#fff"
    },

    message: {
        width: "80%",
        paddingVertical: 20,
        paddingHorizontal: 16,
        marginBottom: 8,
        textAlign: 'center',
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    button: {
        width: 80,
        height: 40,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#3c6b4b",
    },

    buttonView: {
        flexDirection: 'row'
    },

    space: {
        width: 10,
    },
});