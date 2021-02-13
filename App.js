import React from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';


import MessagesScreen from './components/screens/messagesScreen';
import FiltersScreen from './components/screens/filtersScreen';
import NewRideScreen from './components/screens/newRideScreen';
import MyRidesScreen from './components/screens/myRidesScreen';
import SettingsScreen from './components/screens/settingsScreen';
import HomeScreen from './components/screens/homeScreen';
import LoginScreen from './components/screens/loginScreen';

const Stack = createStackNavigator();

export default class App extends React.Component {
  state = {
    appIsReady: false,
    initialRouteName: ''
  }

  componentDidMount() {
    SecureStore.getItemAsync("loginToken").then(value => {
      if (!value) this.setState({
        appIsReady: true,
        initialRouteName: "Login"
      });
      else this.setState({
        appIsReady: true,
        initialRouteName: "Home"
      });
    })
  }

  render() {
    if (!this.state.appIsReady) {
      return null;
    }
    return (
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={this.state.initialRouteName}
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
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}