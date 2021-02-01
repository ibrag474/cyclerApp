import React from 'react';
import { StyleSheet, View } from 'react-native';
import MenuBtn from './buttons/menuButton';

const BottomNav = ({ navigation }) => {
    return (
        <View style={styles.bottomNav}>
            <MenuBtn
                title="New Ride"
                onPress={() =>
                    navigation.navigate('NewRide', {})
                }
            />
            <MenuBtn
                title="Filters"
                onPress={() =>
                    navigation.navigate('Filters', {})
                }
            />
            <MenuBtn
                title="My Rides"
                onPress={() =>
                    navigation.navigate('MyRides', {})
                }
            />
            <MenuBtn
                title="Settings"
                onPress={() =>
                    navigation.navigate('Settings', {})
                }
            />
            <MenuBtn
                title="Messages"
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