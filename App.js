import React from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import MessagesScreen from './components/screens/messagesScreen';
import FiltersScreen from './components/screens/filtersScreen';
import NewRideScreen from './components/screens/newRideScreen';
import MyRidesScreen from './components/screens/myRidesScreen';
import SettingsScreen from './components/screens/settingsScreen';
import HomeScreen from './components/screens/homeScreen';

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
        <Stack.Screen name="Messages" component={MessagesScreen} />
        <Stack.Screen name="Filters" component={FiltersScreen} />
        <Stack.Screen name="NewRide" component={NewRideScreen} />
        <Stack.Screen name="MyRides" component={MyRidesScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}