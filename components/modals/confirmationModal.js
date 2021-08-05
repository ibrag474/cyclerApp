import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableNativeFeedback } from 'react-native';
import Button from '../buttons/button';

export default class ConfirmationModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.onSubmit
        this.props.onClose
        this.props.title
        this.props.message
        this.props.submitBtnTitle
        this.props.closeBtnTitle
        this.props.closeBtn
        */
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
                            <View style={{ flexDirection: "column" }}>
                                <TouchableNativeFeedback
                                    onPress={() => { this.props.onSubmit() }}
                                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                                >
                                    <View
                                        style={{ 
                                            flexDirection: 'row',
                                            width: '100%', 
                                            height: 50, 
                                            backgroundColor: '#f1f1f1',
                                        }}
                                    >
                                        <Text style={styles.buttonText}>{this.props.submitBtnTitle}</Text>
                                    </View>
                                </TouchableNativeFeedback>
                                {
                                    this.props.closeBtn != false ?
                                        [
                                            <View style={styles.space}></View>,
                                            <TouchableNativeFeedback
                                                onPress={() => { this.props.onClose() }}
                                                background={TouchableNativeFeedback.Ripple('#707070', true)}
                                            >
                                                <View
                                                    style={{ 
                                                        flexDirection: 'row',
                                                        width: '100%',
                                                        height: 50
                                                    }}
                                                >
                                                    <Text style={styles.buttonText}>{this.props.closeBtnTitle}</Text>
                                                </View>
                                            </TouchableNativeFeedback>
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
        width: '80%',
        backgroundColor: "#fff",
        borderRadius: 7,
    },

    modalHeader: {
        backgroundColor: "#589F6F",
        paddingVertical: 13,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        width: "100%",

    },

    buttonText: {
        paddingVertical: 14,
        width: "100%",
        textAlign: "center"
    },

    space: {
        width: 10,
    },

    title: {
        color: "#fff",
        fontSize: 24,
        textAlign: "center"
    },
});