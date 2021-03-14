import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default class DatePicker extends React.Component {
    constructor(props) {
        super(props) //mode, onChange
        this.state = {
            
        }
    }

    componentDidMount() { }

    render() {
        return this.props.visible ? (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={new Date()}
                    mode={this.props.mode}
                    timeZoneOffsetInMinutes={0}
                    is24Hour={true}
                    display="default"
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