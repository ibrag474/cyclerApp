import React from 'react';
import { StyleSheet, View } from 'react-native';
import MenuBtn from './buttons/menuButton';
import i18n from "../i18n";

const BottomNav = ({ navigation, onGoBack }) => {
    return (
        <View style={styles.bottomNav}>
            <MenuBtn
                title={i18n.t("newRideTitle")}
                onPress={() =>
                    navigation.navigate('NewRide', {})
                }
            />
            <MenuBtn
                title={i18n.t("filterTitle")}
                onPress={() =>
                    navigation.navigate('Filters', {})
                }
            />
            <MenuBtn
                title={i18n.t('myRidesTitle')}
                onPress={() =>
                    navigation.navigate('MyRides', {})
                }
            />
            <MenuBtn
                title={i18n.t('settingsTitleShort')}
                onPress={() =>
                    navigation.navigate('Settings', {})
                }
            />
            <MenuBtn
                title={i18n.t('messagesTitle')}
                onPress={() =>
                    navigation.navigate('Messages', {})
                }
            />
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
      bottom: 0
    },
  });

  export default BottomNav;