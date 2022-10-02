import React from 'react'
import { View, TextInput, Text, StyleSheet, Appearance as Appr } from 'react-native'

export default class CountingTextInput extends React.Component {
    constructor(props) {
        super(props) // onChangeText, limit, placeholder, defaultValue, multiline
        this.state = {
            length: 0
        }
    }

    componentDidMount() {
        this.setState({ length: this.props.defaultValue.length })
    }

    componentDidUpdate() {
        if (this.state.length != this.props.defaultValue.length) {
            this.setState({ length: this.props.defaultValue.length })
        }
    }

    render() {
        return (
            <View style={{ width: "100%" }}>
                <TextInput
                    ref={this.props.setTextInputRef}
                    style={this.props.style}
                    placeholderTextColor={Appr.getColorScheme() === "light" ? "#000" : "#c4c4c4"}
                    onChangeText={(text) => {
                        if (text.length <= this.props.limit)
                            this.props.onChangeText(text)
                    }}
                    maxLength={this.props.limit}
                    placeholder={this.props.placeholder}
                    defaultValue={this.props.defaultValue}
                    multiline={this.props.multiline ? this.props.multiline : false}
                />
                <Text style={styles.charCounterText}>
                    {this.state.length}/{this.props.limit}
                </Text>
            </View>
        )
    }
}

const styles = StyleSheet.create({
    charCounterText: {
        width: "95.5%",
        textAlign: "right",
        opacity: 0.5,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    }
})