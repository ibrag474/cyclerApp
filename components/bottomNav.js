import React from 'react';
import { StyleSheet, View } from 'react-native';
import MenuBtn from './buttons/menuButton';
import i18n from "../i18n";
import FilterIcon from '../icons/filter';
import PlusIcon from '../icons/plus';
import MyIcon from '../icons/bikeMinimalistic';
import SettingsIcon from '../icons/settings';
import LoginIcon from '../icons/login'
import MessageIcon from '../icons/message';
import * as Device from 'expo-device';

const BottomNav = ({ navigation, parentScreen, guest }) => {
    return (
        <View style={styles.bottomNav}>
            <MenuBtn
                icon ={<PlusIcon style={styles.icon} fill={"#fff"} />}
                title={i18n.t("newRideTitle")}
                onPress={() =>
                    navigation.navigate('NewRide', {})
                }
                disabled={guest}
            />
            <MenuBtn
                icon={<FilterIcon style={styles.icon} />}
                title={i18n.t("filterTitle")}
                onPress={() =>
                    navigation.navigate('Filters', { 
                        parentScreen: parentScreen ? 
                            parentScreen : "Home"
                    })
                }
            />
            <MenuBtn
                icon={<MyIcon style={styles.icon} />}
                title={i18n.t('myRidesTitle')}
                onPress={() =>
                    navigation.navigate('MyRides', {})
                }
                disabled={guest}
            />
            {
                guest ? 
                    <MenuBtn
                        icon={<LoginIcon style={styles.icon} />}
                        title={i18n.t('login')}
                        onPress={() =>
                            navigation.goBack()
                        }
                    />
                :
                    <MenuBtn
                        icon={<SettingsIcon style={styles.icon} />}
                        title={i18n.t('settingsTitleShort')}
                        onPress={() =>
                            navigation.navigate('Settings', {})
                        }
                    />
            }
            {/*<MenuBtn
                icon={<MessageIcon style={styles.icon} />}
                title={i18n.t('messagesTitle')}
                onPress={() =>
                    navigation.navigate('Messages', {})
                }
            />*/}
        </View>
    );
}

const appleBottomNavHeight = Device.deviceYearClass >= 2017 ? 70 : 56

const styles = StyleSheet.create({
    bottomNav: {
        flexDirection: 'row',
        position: 'relative',
        backgroundColor: '#2A2A2A',
        width: '100%',
        height: Device.manufacturer == "Apple" ? appleBottomNavHeight : 56,
        bottom: 0,
        borderTopColor: '#fff',
        borderTopWidth: 1
    },

    icon: {
        height: 22,
        width: 22,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default BottomNav;