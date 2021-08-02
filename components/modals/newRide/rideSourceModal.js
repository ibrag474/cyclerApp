import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableNativeFeedback } from 'react-native';
import i18n from "../../../i18n";

export default class RideSourceModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.onSubmit
        this.props.onClose
        */
        this.state = { value: '' }
    }

    componentDidMount() {
        this.setState({ value: this.props.defaultValue })
    }

    render() {
        return <View>
            <Modal animationType="slide"
                transparent visible={this.props.visible}
                presentationStyle="overFullScreen"
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { () => { this.props.onClose() } }}>
                <View style={styles.viewWrapper}>
                    <View style={styles.modalView}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{i18n.t("selRideSource")}</Text>
                        </View>
                        <TouchableNativeFeedback
                            onPress={() => { this.props.onSubmit("strava") }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View style={[
                                styles.sourceSelectionView,
                                { backgroundColor: "#f1f1f1", borderTopStartRadius: 0, borderTopEndRadius: 0 }
                            ]}>
                                <Text style={styles.optionTitle}>{i18n.t("importFromStrava")}</Text>
                            </View>
                        </TouchableNativeFeedback>
                        <TouchableNativeFeedback
                            onPress={() => { this.props.onSubmit("gpx") }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={[styles.sourceSelectionView, { backgroundColor: "#fff" }]}>
                                <Text style={styles.optionTitle}>{i18n.t("importFromGpx")}</Text>
                            </View>
                        </TouchableNativeFeedback>
                        <TouchableNativeFeedback
                            onPress={() => { this.props.onSubmit("free") }}
                            background={TouchableNativeFeedback.Ripple('#707070', true)}
                        >
                            <View
                                style={[styles.sourceSelectionView, { backgroundColor: "#f1f1f1" }]}>
                                <Text style={styles.optionTitle}>{i18n.t("freeRide")}</Text>
                            </View>
                        </TouchableNativeFeedback>
                    </View>
                </View>
            </Modal>
        </View>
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
        top: "31%",
        left: "10%",
        right: "10%",
        elevation: 5,
        width: '80%',
        backgroundColor: "#fff",
        borderRadius: 7,
    },

    modalHeader: {
        backgroundColor: "#589F6F",
        paddingVertical: 13,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        width: "100%"
    },

    modalTitle: {
        padding: 10,
        fontSize: 24,
        color: "#fff",
        textAlign: 'center'
    },

    sourceSelectionView: {
        width: '100%',
        height: 50,
        borderRadius: 7,
        padding: 15
    },

    space: {
        width: 10,
    },

    title: {
        fontSize: 16,
    },

    optionTitle: {
        textAlign: 'center'
    }
});