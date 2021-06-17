import React from 'react';
import Button from '../buttons/button';
import { StyleSheet, View, Text, Modal } from 'react-native';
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
        return <View>
            {
                <Modal animationType="slide"
                    transparent visible={this.props.visible}
                    presentationStyle="overFullScreen"
                    onRequestClose={ () => { this.props.onClose() } }
                    onDismiss={() => { () => { this.props.onClose() } }}>
                    <View style={styles.viewWrapper}>
                        <View style={styles.modalView}>
                            <Text style={styles.title}>{this.props.title}</Text>
                            <Text style={styles.message}>{this.props.message}</Text>
                            <View style={styles.buttonView}>
                                <Button 
                                    style={styles.button}
                                    textStyle={{ fontSize: 14 }}
                                    title={i18n.t("edit")}
                                    onPress={() => { this.props.onEdit() }} />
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

    message: {
        width: "80%",
        paddingVertical: 8,
        paddingHorizontal: 16,
        marginBottom: 8,
        textAlign: 'center'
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