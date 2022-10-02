import React from 'react';
import { StyleSheet, View, Text, Appearance as Appr } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import i18n from "../i18n";
import * as Device from 'expo-device';
import Button from "../components/buttons/button"

export default class DatePicker extends React.Component {
    constructor(props) {
        super(props) //mode, onChange
        this.date = new Date()
        this.state = {
            date: null
        }
    }

    iphoneSubmit() {
        if (this.state.date !== null) {
            this.props.onChange(this.state.date)
        } else {
            this.props.onChange(this.props.value)
        }
    }

    render() {
        return this.props.visible ?
            <View style={styles.container}>
                <Text style={styles.headerText}>{
                    this.props.mode == "date" ?
                        i18n.t("selRideDate")
                        :
                        i18n.t("selRideTime")
                }</Text>
                <DateTimePicker
                    testID="dateTimePicker"
                    value={this.state.date == null ? this.props.value : this.state.date}
                    mode={this.props.mode}
                    is24Hour={true}
                    display={Device.manufacturer === "Apple" ? "spinner" : "default"}
                    minimumDate={this.props.minimumDate}
                    textColor="white"
                    onChange={(event, date) => {
                        if (Device.manufacturer === "Apple") {
                            this.setState({ date: date })
                        } else {
                            this.props.onChange(date)
                        }
                    }}
                />
                <View style={{ alignItems: "center", marginTop: "15%" }}>
                    {
                        Device.manufacturer === "Apple" ?
                            <Button
                                style={{
                                    backgroundColor:
                                        Appr.getColorScheme() === "light" ? "#589F6F" : "#3c6b4b"
                                }}
                                title={i18n.t("submit")}
                                onPress={() => this.iphoneSubmit()} />
                            : null
                    }
                </View>
            </View>
            : null
    }
}

const styles = StyleSheet.create({
    container: {
        position: "absolute",
        top: 0,
        width: '100%',
        height: '100%',
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        flexDirection: 'column',
    },

    headerText: {
        marginTop: "12%",
        color: "#fff",
        textAlign: "center",
        fontSize: 24
    }
});