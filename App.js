import React from 'react';
import 'react-native-gesture-handler';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

import MessagesScreen from './components/screens/messagesScreen';
import FiltersScreen from './components/screens/filtersScreen';
import NewRideScreen from './components/screens/newRide/newRideScreen';
import MyStravaRidesScreen from './components/screens/newRide/myStravaRidesScreen';
import EditRideScreen from './components/screens/editRideScreen';
import RideScreen from './components/screens/ride/rideScreen';
import RideCommentsScreen from './components/screens/ride/commentsScreen';
import MyRidesScreen from './components/screens/myRidesScreen';
import SettingsScreen from './components/screens/settings/settingsScreen';
import HomeScreen from './components/screens/homeScreen';
import LoginScreen from './components/screens/login/loginScreen';
import ImageViewerScreen from './components/screens/imageViewerScreen';
import StravaLoginScreen from './components/screens/login/stravaLoginScreen';
import NotificationSettingsScreen from './components/screens/settings/notificationsScreen';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Linking from 'expo-linking';

const Stack = createStackNavigator();

const config = {
  screens: {
    Ride: {
      path: "ride/:rideId",
      parse: {
        rideId: (rideId) => `${rideId}`,
      },
    },
    RideComments: {
      path: "rideComments/:rideId",
      parse: {
        rideId: (rideId) => `${rideId}`,
      },
    },
  },
};

export default class App extends React.Component {
  state = {
    appIsReady: false,
    initialRouteName: ''
  }

  linking = {
    prefixes: ["cyqler://app"],
    config
  };

  async componentDidMount() {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    // notification click handling
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      Linking.openURL("cyqler://app/rideComments/" + data.rideId)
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
      <NavigationContainer linking={this.linking}>
        <Stack.Navigator
          initialRouteName={this.state.initialRouteName}
          screenOptions={{
            headerShown: false
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Messages" component={MessagesScreen} />
          <Stack.Screen name="Filters" component={FiltersScreen} />
          <Stack.Screen name="NewRide" component={NewRideScreen} />
          <Stack.Screen name="MyStravaRides" component={MyStravaRidesScreen} />
          <Stack.Screen name="EditRide" component={EditRideScreen} />
          <Stack.Screen name="Ride" component={RideScreen} />
          <Stack.Screen name="RideComments" component={RideCommentsScreen} />
          <Stack.Screen name="MyRides" component={MyRidesScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="StravaLogin" component={StravaLoginScreen} />
          <Stack.Screen name="ImageViewer" component={ImageViewerScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}

const locationPermission = async () => {
  let permission = await Location.getForegroundPermissionsAsync()
  if (permission.status !== 'granted') {
    let { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      //locationPermission()
    }
  }
}

const setDefaultPreferences = async () => {
  const ridesFilter = await AsyncStorage.getItem('rides_filter')
  const dateLow = new Date(), dateHigh = new Date()
  dateHigh.setDate(dateLow.getDate() + 7)
  if (ridesFilter == null) {
    AsyncStorage.setItem('rides_filter', JSON.stringify({
      onlyMyRides: false,
      onlyFriendRides: false,
      bikeType: null,
      groupType: null,
      maxStartDist: 100,
      avgSpd: 15,
      avgSpdLow: null,
      avgSpdHigh: null,
      preferedDistLow: null,
      preferedDistHigh: null,
      rideTimeLow: 0,
      rideTimeHigh: 24,
      rideDateLow: dateLow,
      rideDateHigh: dateHigh,
      wattsKgLow: null,
      wattsKgHigh: null
    }))
  } else {
    let parsed = JSON.parse(ridesFilter)
    parsed.rideDateLow = dateLow
    parsed.rideDateHigh = dateHigh
    AsyncStorage.setItem('rides_filter', JSON.stringify(parsed))
  }

  const settingsFilter = await AsyncStorage.getItem('settings')
  if (settingsFilter == null) {
    AsyncStorage.setItem('settings', JSON.stringify({
      onlyMyRides: false,
      onlyFriendRides: false,
      bikeType: 'all',
      groupType: 'A',
      avgSpd: 15,
      preferedDistLow: 0,
      preferedDistHigh: 100,
    }))
  }

}