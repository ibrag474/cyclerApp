import React from 'react';
import {
    StyleSheet, Text, View, FlatList, TouchableNativeFeedback,
    Appearance as Appr
} from 'react-native';
import Header from '../../headers/headerWIcon';
import MyAccountIcon from '../../../icons/myAccount';
import i18n from "../../../i18n";
import { getMyStatistics, getUserPublicProfile } from '../../../api/userApi';
import * as SecureStore from 'expo-secure-store';
import jwtDecode from "jwt-decode";

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

export default class MyAccount extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {
            profile: {},
            statistics: {},
            isLoaded: false,
        }
    }

    async componentDidMount() {
        const accessToken = await SecureStore.getItemAsync("accessToken")
        await getUserPublicProfile(jwtDecode(accessToken).userid)
            .then(res => {
                const reg_date = new Date(res.reg_date)
                res.reg_date =
                    `${months[reg_date.getMonth()]} ${reg_date.getDate()},`
                    + ` ${reg_date.getFullYear()}`
                if (res.created_rides == undefined) res.created_rides = 0
                if (res.participated == undefined) res.participated = 0
                this.setState({ user: res, loaded: true })
                this.setState({ profile: res })
            })
            .catch(err => {

            })
        await getMyStatistics()
            .then(res => {
                this.setState({ statistics: res })
            })
            .catch(err => {

            })
        this.setState({ isLoaded: true })
    }

    render() {
        let optionsList = this.state.isLoaded ? [
            {
                id: '1', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("cyqlerPoints")}</Text>
                    <Text style={styles.optionValue}>{this.state.statistics.cyqler_points}</Text>
                </View>
            },
            {
                id: '2', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("totalDistance")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.statistics.total_distance / 1000).toFixed(1)} km`}</Text>
                </View>
            },
            {
                id: '3', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("hoursOnBike")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.statistics.total_duration / 60).toFixed(0)} h`}</Text>
                </View>
            },
            {
                id: '4', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("organizedRides")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.profile.created_rides}`}</Text>
                </View>
            },
            {
                id: '5', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("ridesParticipated")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.profile.participated}`}</Text>
                </View>
            },
            {
                id: '6', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("joinDate")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.profile.reg_date}`}</Text>
                </View>
            },
            {
                id: '7', component: <TouchableNativeFeedback
                    onPress={() => { this.navigation.navigate('Settings', {}) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("settingsTitle")}</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '8', component: <TouchableNativeFeedback
                    onPress={() => { 
                        this.navigation.navigate('WebView', { 
                            uri: "https://cyqler.com/for-employee/#get_points" 
                        }) 
                    }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{"Know more about Cyqler Points"}</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            }
        ] : [] 
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("account")} navigation={this.props.navigation}
                    icon={<MyAccountIcon style={styles.headerIcon} fill={"#fff"} />} />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={[{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20
                    }, styles.unequalOptionBackground]}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? styles.equalOptionBackground : styles.unequalOptionBackground}>
                            {item.component}
                        </View>
                }}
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
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: "500",
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});