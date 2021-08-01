import React from 'react';
import { StyleSheet, View, Text, Modal } from 'react-native';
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
                    onRequestClose={ () => { this.props.onClose() } }
                    onDismiss={() => { () => { this.props.onClose() } }}>
                    <View style={styles.viewWrapper}>
                        <View style={styles.modalView}>
                            <Text style={styles.title}>{this.props.title}</Text>
                            <Text style={styles.message}>{this.props.message}</Text>
                            <View style={styles.buttonView}>
                                <Button 
                                    title={this.props.submitBtnTitle} 
                                    onPress={() => { this.props.onSubmit() }}
                                    style={{ width: 100 }} />
                                {
                                    this.props.closeBtn != false ?
                                        [
                                            <View style={styles.space}></View>,
                                            <Button 
                                                title={this.props.closeBtnTitle}
                                                onPress={() => { this.props.onClose() }}
                                                style={{ width: 100 }} />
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