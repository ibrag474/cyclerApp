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
        this.state = { value: '' }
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
                            <Text style={styles.title}>{this.props.title}</Text>
                            <TextInput placeholder={this.props.placeholder}
                                keyboardType={this.props.type}
                                defaultValue={this.props.defaultValue} style={styles.textInput}
                                onChangeText={(value) => this.setState({ value: value.toString() })}
                            />
                            {/** This button is responsible to close the modal */}
                            <View style={styles.buttonView}>
                                <Button
                                    style={styles.button}
                                    textStyle={{ fontSize: 14 }}
                                    title={i18n.t("submit")}
                                    onPress={() => { this.props.onSubmit(this.state.value) }} />
                                <View style={styles.space}></View>
                                <Button
                                    style={styles.button}
                                    textStyle={{ fontSize: 14 }}
                                    title={i18n.t("cancel")}
                                    onPress={() => { this.props.onClose() }} />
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
        justifyContent: "center",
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

    textInput: {
        width: "80%",
        borderRadius: 5,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderColor: "rgba(0, 0, 0, 0.2)",
        borderWidth: 1,
        marginBottom: 8,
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
        fontSize: 16,
    },
});