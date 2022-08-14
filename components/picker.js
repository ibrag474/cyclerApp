import React from 'react';
import { StyleSheet, Text, View, Appearance as Appr } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Device from 'expo-device';

export default class SelectionList extends React.Component {
    /*constructor(props) {
        super(props)
    }*/

    render() {
        return <View style={styles.container}>
            <Text style={styles.title}>{this.props.title}</Text>
            <DateTimePicker
                selectedValue={this.props.defaultValue}
                style={styles.picker}
                itemStyle={{
                    color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
                }}
                textStyle={{
                    fontSize: 16,
                }}
                onValueChange={(itemValue) => {
                    this.props.updateSelection(itemValue);
                }}>
                {
                    this.props.items.map((item, index) => {
                        return <Picker.Item key={index} label={item.label} value={item.value} />
                    })
                }
            </DateTimePicker>
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: Device.manufacturer === "Apple" ? 180 : 50,
        flexDirection: 'row',
    },

    picker: {
        position: 'absolute',
        width: 155,
        height: Device.manufacturer === "Apple" ? 180 : 50,
        top: Device.manufacturer === "Apple" ? -15 : 0,
        right: 6,
        opacity: Device.manufacturer === "Apple" ? 1 : 0.5,
    },
    /*
    picker: {
        position: 'absolute',
        height: 50,
        width: 105,
        top: 0,
        right: 6,
        opacity: 0.5,
    },
    */
    title: {
        position: 'absolute',
        fontSize: 16,
        top: Device.manufacturer === "Apple" ? 80 : 13,
        left: 20,
        alignSelf: 'flex-start',
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },
});