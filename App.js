import React from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MenuBtn from './components/buttons/menuButton';
import MessagesScreen from './components/screens/messages';
import FiltersScreen from './components/screens/filters';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Welcome' }}
        />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Messages" component={MessagesScreen} />
        <Stack.Screen name="Filters" component={FiltersScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const HomeScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.bottomNav}>
        <MenuBtn
          title="New Ride"
          onPress={() =>
            navigation.navigate('Profile', { name: 'Jane' })
          }
        />
        <MenuBtn
          title="Filters"
          onPress={() =>
            navigation.navigate('Filters', { name: 'Jane' })
          }
        />
        <MenuBtn
          title="My Rides"
          onPress={() =>
            navigation.navigate('Profile', { name: 'Jane' })
          }
        />
        <MenuBtn
          title="Settings"
          onPress={() =>
            navigation.navigate('Profile', { name: 'Jane' })
          }
        />
        <MenuBtn
          title="Messages"
          onPress={() =>
            navigation.navigate('Messages', { name: 'Jane' })
          }
        />
      </View>
    </View>
  );
};
const ProfileScreen = ({ navigation, route }) => {
  return <Text>This is jhghjg's profile</Text>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    height: '100%',
    width: '100%'
  },

  bottomNav: {
    flexDirection: 'row',
    position: 'absolute',
    backgroundColor: '#2A2A2A',
    width: '100%',
    height: 60,
    bottom: 0
  },
});
