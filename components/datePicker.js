import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import i18n from "../i18n"

export default class DatePicker extends React.Component {
    constructor(props) {
        super(props) //mode, onChange
        this.date = new Date()
    }

    render() {
        return this.props.visible ? [
            <View style={styles.container}>
                <Text style={styles.headerText}>{i18n.t("selRideDateTime")}</Text>
            </View>,
            <DateTimePicker
                testID="dateTimePicker"
                value={this.props.value}
                mode={this.props.mode}
                is24Hour={true}
                display="default"
                minimumDate={this.props.minimumDate}
                onChange={(event, date) => {
                    this.props.onChange(date)
                }}
            />
        ] : null
    }
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#589F6F',
        flexDirection: 'column',
    },

    headerText: {
        marginTop: "12%",
        color: "#fff",
        textAlign: "center",
        fontSize: 24
    }
});