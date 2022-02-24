import React from 'react';
import { StyleSheet, Text, View, Switch, TouchableNativeFeedback,
Appearance as Appr } from 'react-native';

export default class ToggleSwitch extends React.Component {
    constructor(props) {
        super(props)
        this.toggleSwitch = this.toggleSwitch.bind(this)
        this.state = { isEnabled: false }
    }

    componentDidMount() {
        this.setState({ isEnabled: this.props.isEnabled })
    }

    componentDidUpdate() {
        if (this.props.isEnabled != this.state.isEnabled) {
            this.setState({ isEnabled: this.props.isEnabled })
        }
    }

    toggleSwitch() {
        this.props.changeState()
        this.setState({ isEnabled: !this.state.isEnabled })
    }

    render() {
        return <TouchableNativeFeedback
            onPress={() => {
                this.props.onClick !== undefined ? this.props.onClick() : null
            }}
            background={TouchableNativeFeedback.Ripple('#707070', true)}
        >
            <View style={styles.container}>
                <View style={[{ width: "80%" }, styles.column]}>
                    <Text style={styles.title}>{this.props.title}</Text>
                </View>
                <View style={[{ width: "20%" }, styles.column]}>
                    <Switch
                        style={styles.switch}
                        trackColor={{ false: "#707070", true: "#707070" }}
                        thumbColor={this.state.isEnabled ? "#07d900" : "#fff"}
                        ios_backgroundColor="#3e3e3e"
                        onValueChange={this.toggleSwitch}
                        value={this.state.isEnabled}
                    />
                </View>
            </View>
        </TouchableNativeFeedback>
    }
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 50,
        flexDirection: "row"
    },

    column: {
        height: 50,
        justifyContent: "center"
    },

    switch: {
        transform: [{ scaleX: 1.5 }, { scaleY: 1.4 }],
        alignSelf: "flex-end",
        marginRight: 15, 
        opacity: 0.5,
    },

    title: {
        fontSize: 16,
        paddingLeft: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },
});