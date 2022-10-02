import React from 'react';
import { StyleSheet, View, Modal, TouchableWithoutFeedback } from 'react-native';

export default class CloseableModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.onSubmit
        this.props.onRequestClose
        this.props.onDismiss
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
                onRequestClose={() => { this.props.onRequestClose() }}
                onDismiss={() => { () => { this.props.onDismiss() } }}>
                <TouchableWithoutFeedback onPress={() => { this.props.onDismiss() }}>
                <View style={styles.viewWrapper}>
                    {this.props.children}
                </View>
                </TouchableWithoutFeedback>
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
    }
});