import React from 'react';
import {
    StyleSheet, View, Text, TouchableNativeFeedback,
    Appearance as Appr
} from 'react-native';
import CloseableModal from '../CloseableModal'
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
        return (
            <CloseableModal visible={this.props.visible}
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }}>
                <View style={styles.modalView}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{i18n.t("selectRoute")}</Text>
                    </View>
                    <TouchableNativeFeedback
                        onPress={() => { this.props.onSubmit("free") }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={[styles.sourceSelectionView,
                            styles.unequalOptionBackground,]}>
                            <Text style={styles.optionTitle}>{i18n.t("iDontCare")}</Text>
                        </View>
                    </TouchableNativeFeedback>
                    <TouchableNativeFeedback
                        onPress={() => { this.props.onSubmit("strava") }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View style={[
                            styles.sourceSelectionView, ,
                            styles.equalOptionBackground,
                            { borderTopStartRadius: 0, borderTopEndRadius: 0 }
                        ]}>
                            <Text style={styles.optionTitle}>{i18n.t("importFromStrava")}</Text>
                        </View>
                    </TouchableNativeFeedback>
                    <TouchableNativeFeedback
                        onPress={() => { this.props.onSubmit("gpx") }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={[styles.sourceSelectionView,
                            styles.unequalOptionBackground]}>
                            <Text style={styles.optionTitle}>{i18n.t("importFromGpx")}</Text>
                        </View>
                    </TouchableNativeFeedback>
                    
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

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    modalView: {
        position: "absolute",
        top: "31%",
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
        textAlign: 'center',
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    }
});