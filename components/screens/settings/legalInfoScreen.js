import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableNativeFeedback, Linking,
Appearance as Appr } from 'react-native';
import Header from '../../headers/headerWIcon';
import SettingsIcon from '../../../icons/settings';
import i18n from "../../../i18n";
import getTermsOfUseUrl from '../../../utils/termsOfUseUrl';

export default class LegalInfo extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => {
                        Linking.openURL(getTermsOfUseUrl())
                    }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("terms")}</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },

            {
                id: '2', component: <TouchableNativeFeedback
                    onPress={() => { Linking.openURL("https://cyqler.com/privacy-policy.html") }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("privacyPolicy")}</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            }
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("legalInformation")} navigation={this.props.navigation}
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