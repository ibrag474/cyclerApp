import React from 'react';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import MessagesScreen from './components/screens/messagesScreen';
import FiltersScreen from './components/screens/filtersScreen';
import NewRideScreen from './components/screens/newRideScreen';
import EditRideScreen from './components/screens/editRideScreen';
import RideScreen from './components/screens/rideScreen';
import MyRidesScreen from './components/screens/myRidesScreen';
import SettingsScreen from './components/screens/settings/settingsScreen';
import HomeScreen from './components/screens/homeScreen';
import LoginScreen from './components/screens/loginScreen';
import NotificationSettingsScreen from './components/screens/settings/notificationsScreen';
import * as Location from 'expo-location';
import i18n from './i18n';

const Stack = createStackNavigator();

export default class App extends React.Component {
  state = {
    appIsReady: false,
    initialRouteName: ''
  }

  async componentDidMount() {
    // notification click handling
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      console.log(data)
      this.setState({
        appIsReady: true,
        initialRouteName: "MyRides"
      })
      subscription.remove()
    });
    locationPermission()
    setDefaultPreferences()
    SecureStore.getItemAsync("loginToken").then(value => {
      if (!value) this.setState({
        appIsReady: true,
        initialRouteName: "Login"
      })
      else this.setState({
        appIsReady: true,
        initialRouteName: "Home"
      })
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
          <Stack.Screen name="EditRide" component={EditRideScreen} />
          <Stack.Screen name="Ride" component={RideScreen} />
          <Stack.Screen name="MyRides" component={MyRidesScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}

const locationPermission = async () => {
  let permission = await Location.getPermissionsAsync()
  if (permission.status !== 'granted') {
    let { status } = await Location.requestPermissionsAsync()
    if (status !== 'granted') {
      //locationPermission()
    }
  }
}

const setDefaultPreferences = async () => {
  const ridesFilter = await AsyncStorage.getItem('rides_filter')
  if (ridesFilter == null) {
    AsyncStorage.setItem('rides_filter', JSON.stringify({
      onlyMyRides: false,
      onlyFriendRides: false,
      bikeType: null,
      bikeTypes: [
        { label: i18n.t("all"), value: null },
        { label: i18n.t("road"), value: "road" },
        { label: i18n.t("mtb"), value: "mtb" },
      ],
      groupType: null,
      groupTypes: [
        { label: i18n.t("all"), value: null },
        { label: i18n.t("man"), value: "man" },
        { label: i18n.t("woman"), value: "woman" },
      ],
      maxStartDist: 10,
      avgSpdLow: null,
      avgSpdHigh: null,
      preferedDistLow: null,
      preferedDistHigh: null,
      rideTimeLow: 0,
      rideTimeHigh: 24,
      rideDateLow: null,
      rideDateHigh: null,
    }))
  } else {
    const dateLow = new Date(), dateHigh = new Date()
    dateHigh.setDate(dateLow.getDate() + 7)
    let parsed = JSON.parse(ridesFilter)
    parsed.rideDateLow = dateLow
    parsed.rideDateHigh = dateHigh
    AsyncStorage.setItem('rides_filter', JSON.stringify(parsed))
  }
}