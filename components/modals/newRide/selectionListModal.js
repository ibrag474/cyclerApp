import React from 'react';
import { StyleSheet, View, Text, TouchableNativeFeedback, Appearance as Appr } from 'react-native';
import CloseableModal from '../CloseableModal';
import i18n from "../../../i18n";

const groupTypes = [
    { label: i18n.t("all"), value: "A" },
    { label: i18n.t("man"), value: "M" },
    { label: i18n.t("woman"), value: "W" },
]

export default class SelectionListModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.title
        this.props.options
        this.props.onSubmit
        */
    }

    componentDidMount() {
        this.setState({ value: this.props.defaultValue })
    }

    render() {
        return (
            <CloseableModal
                visible={this.props.visible}
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }}>
                <View style={styles.modalView}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.title}>{this.props.title}</Text>
                    </View>
                    {
                        this.props.options.map((t, i) => {
                            return <TouchableNativeFeedback
                                key={i}
                                onPress={() => { this.props.onSubmit(t.value) }}
                                background={TouchableNativeFeedback.Ripple('#707070', true)}
                            >
                                <View style={[
                                    styles.typeSelectionView,
                                    i % 2 ?
                                        styles.equalOptionBackground
                                        :
                                        styles.unequalOptionBackground,
                                    {
                                        borderTopStartRadius: 0,
                                        borderTopEndRadius: 0
                                    }
                                ]}>
                                    <Text style={styles.optionTitle}>{t.label}</Text>
                                </View>
                            </TouchableNativeFeedback>
                        })
                    }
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

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    typeSelectionView: {
        width: '100%',
        height: 50,
        borderRadius: 7,
        padding: 15
    },

    space: {
        width: 10,
    },

    title: {
        textAlign: "center",
        fontSize: 24,
        color: "#fff"
    },

    optionTitle: {
        textAlign: 'center',
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    }
});