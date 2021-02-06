import React from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import Header from '../headers/smallHeader';
import i18n from "../../i18n";

const DATA = [
    { id: '1', title: "Justinas Robikas" },
    { id: '2', title: "Jolanta Danieliene" },
    { id: '3', title: "Evaldas Januškis" },
    { id: '4', title: "Justinas Robikas" },
    { id: '5', title: "Sep 28 - Bezdonių ratas" },
    { id: '6', title: "Sep 29 - Bezdonių ratas" },
    { id: '7', title: "Aug 28 - Bezdonių ratas" },
]

const Item = ({ title }) => (
    <View style={styles.item}>
        <Text style={styles.title}>{title}</Text>
    </View>
);

const renderItem = ({ item }) => (
    <Item title={item.title} />
);

export default class Messages extends React.Component {
    constructor(props) {
        super(props)
    }

    render() {
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("messagesTitle")} navigation={this.props.navigation} />}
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