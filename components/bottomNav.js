import React from 'react';
import { StyleSheet, View } from 'react-native';
import MenuBtn from './buttons/menuButton';
import i18n from "../i18n";
import Svg, { Path } from 'react-native-svg';
import filterIcon from '../icons/filter';
import PlusIcon from '../icons/plus';
import MyIcon from '../icons/bikeMinimalistic';
import SettingsIcon from '../icons/settings';
import MessageIcon from '../icons/message';

const BottomNav = ({ navigation, parentScreen }) => {
    return (
        <View style={styles.bottomNav}>
            <MenuBtn
                icon ={<PlusIcon style={styles.icon} fill={"#fff"} />}
                title={i18n.t("newRideTitle")}
                onPress={() =>
                    navigation.navigate('NewRide', {})
                }
            />
            <MenuBtn
                icon={
                    <Svg style={styles.icon}
                        viewBox="0 0 477.875 477.875"
                        fill="#fff"
                    >
                        <Path d={filterIcon} />
                    </Svg>
                }
                title={i18n.t("filterTitle")}
                onPress={() =>
                    navigation.navigate('Filters', { 
                        parentScreen: parentScreen ? 
                            parentScreen : "Home"
                    })
                }
            />
            <MenuBtn
                icon={<MyIcon style={styles.icon} fill={"#fff"} />}
                title={i18n.t('myRidesTitle')}
                onPress={() =>
                    navigation.navigate('MyRides', {})
                }
            />
            <MenuBtn
                icon={<SettingsIcon style={styles.icon} />}
                title={i18n.t('settingsTitleShort')}
                onPress={() =>
                    navigation.navigate('Settings', {})
                }
            />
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

const styles = StyleSheet.create({
    bottomNav: {
        flexDirection: 'row',
        position: 'relative',
        backgroundColor: '#2A2A2A',
        width: '100%',
        height: 56,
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