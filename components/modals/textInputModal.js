import React from 'react';
import Button from '../buttons/button';
import { StyleSheet, View, Text, TextInput, Appearance as Appr } from 'react-native';
import CloseableModal from './CloseableModal';
import i18n from "../../i18n";
import { osName } from 'expo-device';

export default class TextInputModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.defaultValue
        this.props.onSubmit
        this.props.onClose
        this.props.title
        this.props.type
        this.props.placeholder
        */
        this.state = { value: '', changed: false }
    }

    componentDidMount() {
        this.setState({ value: this.props.defaultValue })
    }

    render() {
        return (
            <CloseableModal animationType="slide"
                transparent visible={this.props.visible}
                presentationStyle="overFullScreen"
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }}>
                <View style={styles.modalView}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.title}>{this.props.title}</Text>
                    </View>
                    <TextInput placeholder={this.props.placeholder}
                        placeholderTextColor={Appr.getColorScheme() === "light" ? "#000" : "#c4c4c4"}
                        keyboardType={this.props.type}
                        defaultValue={this.props.defaultValue} style={styles.textInput}
                        onChangeText={(value) => this.setState({ value: value.toString(), changed: true })}
                    />
                    <View style={styles.buttonView}>
                        <Button
                            style={styles.button}
                            textStyle={{ fontSize: 14 }}
                            title={i18n.t("submit")}
                            onPress={() => {
                                if (this.state.changed)
                                    this.props.onSubmit(this.state.value)
                                else this.props.onSubmit(this.props.defaultValue)
                            }} />
                        {
                            this.props.closeBtn != false ?
                                [
                                    <View style={styles.space}></View>,
                                    <Button
                                        style={styles.button}
                                        textStyle={{ fontSize: 14 }}
                                        title={i18n.t("cancel")}
                                        onPress={() => { this.props.onClose() }} />
                                ]
                                : null
                        }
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

    textInput: {
        width: "90%",
        paddingBottom: 5,
        paddingHorizontal: osName === "iOS" ? 16 : 0,
        marginTop: osName === "iOS" ? 18 : 12,
        marginBottom: 20,
        borderColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        borderBottomWidth: 1,
        textAlign: "center",
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    button: {
        width: 80,
        height: 40,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#3c6b4b"
    },

    buttonView: {
        flexDirection: 'row'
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