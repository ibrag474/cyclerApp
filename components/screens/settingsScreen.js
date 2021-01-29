import React from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter'

const DATA = [
    { id: '1', title: "Filtras 1" },
    { id: '2', title: "Filtras 2" },
    { id: '3', title: "Filtras 3" },
    { id: '4', title: "Filtras 4" },
    { id: '5', title: "Filtras 5" },
    { id: '6', title: "Filtras 6" },
    { id: '7', title: "Filtras 7" },
]

const Item = ({ title }) => (
    <View style={styles.item}>
        <Text style={styles.title}>{title}</Text>
    </View>
);

const renderItem = ({ item }) => (
    <Item title={item.title} />
);

export default class Settings extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={"Settings"} navigation={this.props.navigation}
                icon={filterIcon}/>}
                style={styles.flatList}
                data={DATA}
                renderItem={renderItem}
                keyExtractor={item => item.id}
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#589F6F',
    },

    flatList: {
        backgroundColor: '#fff',
    },

    item: {
        backgroundColor: '#f9c2ff',
        padding: 20,
        marginVertical: 8,
        marginHorizontal: 16,
    },

    title: {
        fontSize: 32,
    },
});