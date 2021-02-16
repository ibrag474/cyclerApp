import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';

export default class SelectionList extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
            selectedValue: '',
            items: [],
            updates: 0,
        }
    }

    componentDidMount() {
        this.setState({ items: this.props.items })
    }

    render() {
        return <View style={styles.container}>
            <Text style={styles.title}>{this.props.title}</Text>
            <Picker
                selectedValue={this.props.defaultValue}
                style={styles.picker}
                textStyle={{ fontSize: 20 }}
                onValueChange={(itemValue, itemIndex) => {
                    if (this.state.updates > 0) {
                        this.props.updateSelection(itemValue);
                        this.setState({ selectedValue: itemValue });
                    } else {
                        this.setState({updates: 1})
                    }
                }}>
                {
                    this.state.items.map((item, index) => {
                        return <Picker.Item key={index} label={item.label} value={item.value} />
                    })
                }
            </Picker>
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 50,
        flexDirection: 'row',
    },

    picker: {
        position: 'absolute',
        height: 50,
        width: 105,
        top: 0,
        right: 6,
        opacity: 0.5,
        transform: [
            { scaleX: 1.2 },
            { scaleY: 1.2 },
        ]
    },

    title: {
        position: 'absolute',
        fontSize: 20,
        top: 10,
        left: 20,
        alignSelf: 'flex-start',
    },
});