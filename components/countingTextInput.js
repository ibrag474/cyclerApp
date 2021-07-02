import React from 'react'
import { View, TextInput, Text } from 'react-native'

export default class CountingTextInput extends React.Component {
    constructor(props) {
        super(props) // onChangeText, limit, placeholder, defaultValue, multiline
        this.state = {
            length: 0
        }
    }

    render() {
        return (
            <View style={{ width: "100%" }}>
                <TextInput
                    style={this.props.style}
                    onChangeText={(text) => {
                        this.setState({ length: text.length})
                        if (text.length <= this.props.limit)
                            this.props.onChangeText(text)
                    }}
                    maxLength={ this.props.limit }
                    placeholder={this.props.placeholder}
                    defaultValue={this.props.defaultValue}
                    multiline={this.props.multiline ? this.props.multiline : false}
                />
                <Text style={{ width: "95.5%", textAlign: "right", opacity: 0.5 }}>
                    {this.state.length}/{this.props.limit}
                </Text>
            </View>
        )
    }
}