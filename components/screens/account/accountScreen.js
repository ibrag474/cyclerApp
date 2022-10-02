import React from 'react';
import {
    StyleSheet, Text, View, FlatList, TouchableNativeFeedback,
    Appearance as Appr
} from 'react-native';
import Header from '../../headers/headerWIcon';
import MyIcon from "../../../icons/bikeMinimalistic"
import Medal from "../../../icons/medal"
import i18n from "../../../i18n";
import { getUserPublicProfile } from '../../../api/userApi';

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

export default class Account extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = { user: { name: "", surname: "" }, loaded: false }
    }

    componentDidMount() {
        getUserPublicProfile(this.props.route.params.userid)
            .then(res => {
                if (res.birthdate != null) {
                    const birthdate = new Date(res.birthdate)
                    res.birthdate =
                        `${months[birthdate.getMonth()]} ${birthdate.getDate()},`
                        + ` ${birthdate.getFullYear()}`
                }
                const reg_date = new Date(res.reg_date)
                res.reg_date =
                    `${months[reg_date.getMonth()]} ${reg_date.getDate()},`
                    + ` ${reg_date.getFullYear()}`
                this.setState({ user: res, loaded: true })
            })
            .catch(err => {
                Alert.alert(i18n.t("error"), err.message)
            })
    }

    getAttribute(attr) {
        if (this.state.user[attr] != null) {
            return this.state.user[attr]
        } else {
            return '-'
        }
    }

    render() {
        let optionsList = [], awards = []
        if (this.state.loaded) {
            if (this.state.user.created_rides > 10) awards.push(<Medal fill={"#CD7F32"}/>)
            if (this.state.user.created_rides > 50) awards.push(<Medal fill={"#C0C0C0"}/>)
            if (this.state.user.created_rides > 100) awards.push(<Medal fill={"#D4AF37"}/>)
            optionsList = [
                {
                    id: '1', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("awards")}</Text>
                        <View style={{
                            position: "absolute", top: 15, right: 20, flexDirection: "row"
                        }}>
                            {awards.map(a => a)}
                        </View>
                    </View>
                },
                {
                    id: '2', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("organizedRides")}</Text>
                        <Text style={styles.optionValue}>{this.state.user.created_rides}</Text>
                    </View>
                },
                {
                    id: '3', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("ridesParticipated")}</Text>
                        <Text style={styles.optionValue}>{this.state.user.participated}</Text>
                    </View>
                },
                /*{
                    id: '4', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("bio")}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                },
                {
                    id: '5', component: <View
                        style={{ flexDirection: 'row', width: '100%', minHeight: 50 }}>
                        <Text style={styles.optionTitle}>{this.getAttribute("about")}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                },
                {
                    id: '6', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("birthday")}</Text>
                        <Text style={styles.optionValue}>{this.getAttribute("birthdate")}</Text>
                    </View>
                },
                {
                    id: '7', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("city")}</Text>
                        <Text style={styles.optionValue}>{this.getAttribute("city")}</Text>
                    </View>
                },
                {
                    id: '8', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("gender")}</Text>
                        <Text style={styles.optionValue}>{this.getAttribute("gender")}</Text>
                    </View>
                },*/
                {
                    id: '9', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("joinDate")}</Text>
                        <Text style={styles.optionValue}>{this.getAttribute("reg_date")}</Text>
                    </View>
                },
            ]
        }
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header
                    title={`${this.state.user.name} ${this.state.user.surname}`}
                    navigation={this.props.navigation}
                    icon={<MyIcon style={styles.headerIcon} fill={"#fff"} />} />}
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
        fontWeight: '200',
        opacity: 0.5,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});