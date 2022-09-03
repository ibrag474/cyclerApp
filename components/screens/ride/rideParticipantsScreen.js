import React from 'react';
import {
    StyleSheet, View, FlatList, Appearance as Appr, TouchableNativeFeedback, Text,
    Alert
} from 'react-native';
import Header from '../../headers/smallHeader.js';
import i18n from "../../../i18n";
import { getRideParticipants } from '../../../api/ridesApi.js';
import jwtDecode from "jwt-decode"
import * as SecureStore from 'expo-secure-store'
import Button from '../../buttons/button'
import * as FileSystem from 'expo-file-system'
import * as Sharing from "expo-sharing"

const renderItem = (item, index, navigation) => {
    return <View style={[styles.shadowedContainer, styles.authorView]}>
        <TouchableNativeFeedback
            onPress={() => {
                navigation.navigate("Account", { userid: item.id })
            }}
            background={TouchableNativeFeedback.Ripple('#707070', true)}
        >
            <View
                style={styles.authorViewLeft}>
                <Text style={{
                    textDecorationLine: "underline",
                    fontSize: 18
                }}>
                    {`${item.name} ${item.surname}`}
                </Text>
            </View>
        </TouchableNativeFeedback>
    </View>
}

export default class ParticipantsScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {
            ride_participants: [],
            permissions: []
        }
    }

    async componentDidMount() {
        getRideParticipants({ id: this.props.route.params.rideId })
            .then(async res => {
                this.setState({ ride_participants: res })
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
        const accessToken = await SecureStore.getItemAsync("accessToken")
        console.log(jwtDecode(accessToken).permissions)
        this.setState({ permissions: jwtDecode(accessToken).permissions })
    }

    handleGetParticipants() {
        getRideParticipants({ id: this.props.route.params.rideId })
            .then(async res => {
                let csv = "Name;Surname;Email;Phone\n"
                res.forEach(p => {
                    csv += `${p.name};${p.surname};${p.email};${p.phone}\n`
                })
                let fileUri = FileSystem.documentDirectory + "participants.csv";
                await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
                const shareResult = await Sharing.shareAsync(fileUri, {
                    uti: "public.item",
                    mimeType: "text/csv"
                })
                FileSystem.deleteAsync(fileUri, { idempotent: true })
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    render() {
        let headersOptions = []
        if (this.state.permissions.includes("download_ride_participants")) {
            headersOptions.push(
                <Button
                    style={[
                        { borderRadius: 10, elevation: 10, backgroundColor: "#f1f1f1" }
                    ]}
                    textStyle={{ color: "#000" }}
                    onPress={() => this.handleGetParticipants()}
                    title={i18n.t('getParticipants')} />
            )
        }
        return <View style={styles.container}>
            <Header title={i18n.t("youRideWith")} navigation={this.navigation}
                options={headersOptions == [] ? null : headersOptions} />
            <FlatList
                ref={ref => this.flatList = ref}
                style={styles.flatList}
                data={this.state.ride_participants}
                renderItem={({ item, index }) => renderItem(item, index, this.navigation)}
                keyExtractor={(item, index) => index}
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: "center",
    },

    flatList: {
        width: "100%",
        height: "100%"
    },

    shadowedContainer: {
        alignItems: "center",
        padding: 10,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 8,
        shadowOpacity: 0.3,
        backgroundColor: "#fff",
        borderRadius: 15,
        marginHorizontal: 20,
        marginVertical: 5,
        elevation: 3
    },

    authorView: {
        flexDirection: "row",
        height: 50,
    },

    authorViewLeft: {
        flexDirection: "row",
        position: "absolute",
        left: 30
    },

    authorViewRight: {
        flexDirection: "row",
        position: "absolute",
        right: 30
    }
});