import React from 'react';
import Button from '../buttons/button';
import { StyleSheet, View, Text, Modal, TextInput } from 'react-native';
import i18n from "../../i18n";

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
        return <View>
            {
                <Modal animationType="slide"
                    transparent visible={this.props.visible}
                    presentationStyle="overFullScreen"
                    onRequestClose={() => { this.props.onClose() }}
                    onDismiss={() => { () => { this.props.onClose() } }}>
                    <View style={styles.viewWrapper}>
                        <View style={styles.modalView}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.title}>{this.props.title}</Text>
                            </View>
                            <TextInput placeholder={this.props.placeholder}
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
                    </View>
                </Modal>
            }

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
        alignItems: "center",
        position: "absolute",
        top: "35%",
        left: "10%",
        right: "10%",
        elevation: 5,
        height: 180,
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

    textInput: {
        width: "100%",
        paddingVertical: 12,
        paddingHorizontal: 16,
        marginBottom: 8,
        textAlign: "center"
    },

    button: {
        width: 80,
        height: 40,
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