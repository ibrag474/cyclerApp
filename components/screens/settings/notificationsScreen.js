import React from 'react';
import { StyleSheet, View, FlatList, Appearance as Appr } from 'react-native';
import Header from '../../headers/headerWIcon';
import SettingsIcon from '../../../icons/settings';
import {getPreferences, updatePreferences} from '../../../api/userApi';
import ToggleSwitch from '../../switch';
import i18n from "../../../i18n";

export default class Settings extends React.Component {
    constructor(props) {
        super(props);
        this.updatePrefs = this.updatePrefs.bind(this)
        this.navigation = this.props.navigation
        this.state = {
            prefs: {
                push: false,
                pushNewRides: false,
                pushFriendRides: true,
                pushMessages: false,
                pushEvents: true,
                pushNewUserInRide: true,
                email: false,
                emailNewRides: false,
                emailFriendRides: false,
                emailMessages: false,
                emailEvents: false,
                emailNewUserInRide: false,
                team: true,
                teamPromotions: false,
                newRideNotif: {}
            },
            prefsChanged: false
        }
    }

    componentDidMount() {
        getPreferences()
        .then(res => {
            if (Object.keys(res).length > 0) {
                this.updatePrefs(res)
                this.setState({prefsChanged: false})
            }
        })
        .catch(() => {
            Alert.alert(i18n.t("error"), i18n.t("getPrefsErr"))
            this.props.navigation.goBack()
        })
    }

    updatePrefs(items) {
        let newState = this.state.prefs
        for(let key in items) {
            newState[key] = items[key]
        } 
        //AsyncStorage.setItem('rides_filter', JSON.stringify(newState))
        this.setState({prefs: newState, prefsChanged: true})
    }

    componentWillUnmount() {
        if (this.state.prefsChanged) {
            updatePreferences({ prefs:this.state.prefs })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
        }
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <ToggleSwitch isEnabled={this.state.prefs.push}
                    changeState={() => { this.updatePrefs({push: !this.state.prefs.push}) }}
                    title={`${i18n.t("push")}`} />
            },
            {
                id: '2', component: <ToggleSwitch isEnabled={this.state.prefs.pushNewRides}
                    changeState={() => {
                        this.updatePrefs({pushNewRides: !this.state.prefs.pushNewRides})
                        if (this.state.prefs.pushNewRides)
                            this.navigation.navigate("NewRideNotificationSettings")
                    }}
                    onClick={() => { this.navigation.navigate("NewRideNotificationSettings") }}
                    title={`  ${i18n.t("newRides")}`} />
            },
            /*{
                id: '3', component: <ToggleSwitch isEnabled={this.state.prefs.pushFriendRides}
                    changeState={() => { this.updatePrefs({pushFriendRides: !this.state.prefs.pushFriendRides}) }}
                    title={`  ${i18n.t("friendRides")}`} />
            },*/
            /*{
                id: '4', component: <ToggleSwitch isEnabled={this.state.prefs.pushMessages}
                    changeState={() => { this.updatePrefs({pushMessages: !this.state.prefs.pushMessages}) }}
                    title={`  ${i18n.t("messages")}`} />
            },*/
            /*{
                id: '5', component: <ToggleSwitch isEnabled={this.state.prefs.pushEvents}
                    changeState={() => { this.updatePrefs({pushEvents: !this.state.prefs.pushEvents}) }}
                    title={`  ${i18n.t("events")}`} />
            },*/
            {
                id: '6', component: <ToggleSwitch isEnabled={this.state.prefs.pushNewUserInRide}
                    changeState={() => { this.updatePrefs({pushNewUserInRide: !this.state.prefs.pushNewUserInRide}) }}
                    title={`  ${i18n.t("newUserInRide")}`} />
            },
            /*{
                id: '7', component: <ToggleSwitch isEnabled={this.state.prefs.email}
                    changeState={() => { this.updatePrefs({email: !this.state.prefs.email}) }}
                    title={`${i18n.t("email")}`} />
            },
            {
                id: '8', component: <ToggleSwitch isEnabled={this.state.prefs.emailNewRides}
                    changeState={() => { this.updatePrefs({emailNewRides: !this.state.prefs.emailNewRides}) }}
                    title={`  ${i18n.t("newRides")}`} />
            },
            {
                id: '9', component: <ToggleSwitch isEnabled={this.state.prefs.emailFriendRides}
                    changeState={() => { this.updatePrefs({emailFriendRides: !this.state.prefs.emailFriendRides}) }}
                    title={`  ${i18n.t("friendRides")}`} />
            },
            {
                id: '10', component: <ToggleSwitch isEnabled={this.state.prefs.emailMessages}
                    changeState={() => { this.updatePrefs({emailMessages: !this.state.prefs.emailMessages}) }}
                    title={`  ${i18n.t("messages")}`} />
            },
            {
                id: '11', component: <ToggleSwitch isEnabled={this.state.prefs.emailEvents}
                    changeState={() => { this.updatePrefs({emailEvents: !this.state.prefs.emailEvents}) }}
                    title={`  ${i18n.t("events")}`} />
            },
            {
                id: '12', component: <ToggleSwitch isEnabled={this.state.prefs.emailNewUserInRide}
                    changeState={() => { this.updatePrefs({emailNewUserInRide: !this.state.prefs.emailNewUserInRide}) }}
                    title={`  ${i18n.t("newUserInRide")}`} />
            },
            {
                id: '13', component: <ToggleSwitch isEnabled={this.state.prefs.team}
                    changeState={() => { this.updatePrefs({team: !this.state.prefs.team})} }
                    title={`${i18n.t("team")}`} />
            },
            {
                id: '14', component: <ToggleSwitch isEnabled={this.state.prefs.teamPromotions}
                    changeState={() => { this.updatePrefs({teamPromotions: !this.state.prefs.teamPromotions}) }}
                    title={`  ${i18n.t("promotions")}`} />
            },*/
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("notifications")} navigation={this.props.navigation}
                icon={<SettingsIcon style={styles.headerIcon} fill={"#fff"} />} />}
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

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});