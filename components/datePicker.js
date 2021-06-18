import React from 'react';
import { StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default class DatePicker extends React.Component {
    constructor(props) {
        super(props) //mode, onChange
        this.date = new Date()
        this.timeZoneOffsetInMinutes = 
            this.date.getTimezoneOffset() > 0 ?
                this.date.getTimezoneOffset() * -1 : Math.abs(this.date.getTimezoneOffset())
    }

    render() {
        return this.props.visible ? (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={this.props.value}
                    mode={this.props.mode}
                    timeZoneOffsetInMinutes={this.timeZoneOffsetInMinutes}
                    is24Hour={true}
                    display="default"
                    minimumDate={this.props.minimumDate}
                    onChange={(event, date) => {
                        this.props.onChange(date)
                    }}
                />
        ) : null
    }
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 50,
        flexDirection: 'row',
    },
});