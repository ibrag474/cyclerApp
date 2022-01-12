import React from 'react';
import 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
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
import GuestHomeScreen from './components/screens/guest/homeScreen';
import GuestRideScreen from './components/screens/guest/rideScreen';
import LoginScreen from './components/screens/login/loginScreen';
import GetStartedScreen from './components/screens/login/getStartedScreen';
import ImageViewerScreen from './components/screens/imageViewerScreen';
import StravaLoginScreen from './components/screens/login/stravaLoginScreen';
import NotificationSettingsScreen from './components/screens/settings/notificationsScreen';
import NewRideNotificationSettingsScreen from './components/screens/settings/newRideNotificationSettingsScreen';
import MapScreen from './components/screens/map/mapScreen';
import AccountScreen from './components/screens/settings/accountScreen';
import LegalInfoScreen from './components/screens/settings/legalInfoScreen';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Linking from 'expo-linking';
import { navigationRef } from './RootNavigation';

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
      path: "discussion/:rideId",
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
    locationPermission()
    notificationsPermission()
    setDefaultPreferences()
    SecureStore.getItemAsync("refreshToken").then(value => {
      if (!value) this.setState({
        appIsReady: true,
        initialRouteName: "GetStarted"
      })
      else this.setState({
        appIsReady: true,
        initialRouteName: "Home"
      })
    })
    // notification click handling
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      Linking.openURL(data.url)
      subscription.remove()
    });
  }

  render() {
    if (!this.state.appIsReady) {
      return null;
    }
    return (
      <NavigationContainer ref={navigationRef} linking={this.linking}>
        <Stack.Navigator
          initialRouteName={this.state.initialRouteName}
          screenOptions={{
            headerShown: false
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="GuestHome" component={GuestHomeScreen} />
          <Stack.Screen name="Messages" component={MessagesScreen} />
          <Stack.Screen name="Filters" component={FiltersScreen} />
          <Stack.Screen name="NewRide" component={NewRideScreen} />
          <Stack.Screen name="MyStravaRides" component={MyStravaRidesScreen} />
          <Stack.Screen name="EditRide" component={EditRideScreen} />
          <Stack.Screen name="Ride" component={RideScreen} />
          <Stack.Screen name="GuestRide" component={GuestRideScreen} />
          <Stack.Screen name="RideComments" component={RideCommentsScreen} />
          <Stack.Screen name="MyRides" component={MyRidesScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
          <Stack.Screen name="NewRideNotificationSettings" component={NewRideNotificationSettingsScreen} />
          <Stack.Screen name="GetStarted" component={GetStartedScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="StravaLogin" component={StravaLoginScreen} />
          <Stack.Screen name="ImageViewer" component={ImageViewerScreen} />
          <Stack.Screen name="Map" component={MapScreen} />
          <Stack.Screen name="Account" component={AccountScreen} />
          <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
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

const notificationsPermission = async () => {
  let permission = await Notifications.getPermissionsAsync()
  if (permission.status !== 'granted') {
    let { status } = await Notifications.requestPermissionsAsync()
  }
}

const setDefaultPreferences = async () => {
  const ridesFilter = await AsyncStorage.getItem('rides_filter')
  const dateLow = new Date(), dateHigh = new Date()
  dateHigh.setDate(dateLow.getDate() + 9)
  if (ridesFilter == null) {
    AsyncStorage.setItem('rides_filter', JSON.stringify({
      onlyMyRides: false,
      onlyFriendRides: false,
      bikeType: null,
      groupType: null,
      maxStartDist: 100,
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
      bikeType: 'road',
      groupType: 'A',
      avgSpd: 20,
      preferedDistLow: 0,
      preferedDistHigh: 100,
    }))
  }

}