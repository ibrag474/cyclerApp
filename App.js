import React from 'react';
// import 'react-native-gesture-handler'; delete if app works without that
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Linking from 'expo-linking';
import { navigationRef } from './RootNavigation';
import * as StatusBar from 'expo-status-bar';
import { osName } from 'expo-device';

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
import RegisterScreen from "./components/screens/login/registerScreen";
import ResetPasswordScreen from './components/screens/login/resetPasswordScreen';
import EmailLoginScreen from "./components/screens/login/emailLoginScreen";
import ChooseUserTypeScreen from './components/screens/login/chooseUserTypeScreen';
import GetStartedScreen from './components/screens/login/getStartedScreen';
import ImageViewerScreen from './components/screens/imageViewerScreen';
import NotificationSettingsScreen from './components/screens/settings/notificationsScreen';
import NewRideNotificationSettingsScreen from './components/screens/settings/newRideNotificationSettingsScreen';
import MapScreen from './components/screens/map/mapScreen';
import MyAccountScreen from './components/screens/settings/myAccountScreen';
import AccountScreen from './components/screens/account/accountScreen';
import LegalInfoScreen from './components/screens/settings/legalInfoScreen';
import RideParticpantsScreen from "./components/screens/ride/rideParticipantsScreen";
import AllowNotificationScreen from "./components/screens/login/allowNotificationScreen";
import AllowLocationScreen from "./components/screens/login/allowLocationScreen";
import JoinOrganizationScreen from "./components/screens/account/joinOrganizationScreen";
import WebViewScreen from "./components/screens/WebViewScreen";

import amp from "./utils/analyticsAmplitude"

import { AppRegistry } from 'react-native';

const Stack = createStackNavigator();

const config = {
  screens: {
    ResetPassword: {
      path: "reset_password/:code",
      parse: {
        code: (code) => `${code}`,
      },
    },
    JoinOrganization: {
      path: "join_organization/:token",
      parse: {
        token: (token) => `${token}`,
      },
    },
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
    prefixes: [Linking.createURL("app/")],
    config
  };

  async componentDidMount() {

    //HEADLESS JS TEST
    AppRegistry.registerHeadlessTask('RecordActivityTask', () =>
      require("./RecordActivityTask")
    );

    if (osName != "ios") {
      StatusBar.setStatusBarTranslucent(true)
      StatusBar.setStatusBarBackgroundColor("transparent")
    }
    StatusBar.setStatusBarStyle("auto")
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: true,
      }),
    });

    setDefaultPreferences()
    SecureStore.getItemAsync("refreshToken").then(value => {
      if (!value) {
        amp.track("NOT_LOGGED_IN_USER_ENTERED")
        this.setState({
          appIsReady: true,
          initialRouteName: "ChooseUserType"
        })
      } else {
        amp.track("LOGGED_IN_USER_ENTERED")
        this.setState({
          appIsReady: true,
          initialRouteName: "Home"
        })
      }
    })
    // notification click handling
    const subscription = Notifications.addNotificationResponseReceivedListener(async response => {
      const data = response.notification.request.content.data;
      await Linking.openURL(data.url).catch(e => console.error(e))
      subscription.remove()
    })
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
          <Stack.Screen name="NewRideNotificationSettings" component={NewRideNotificationSettingsScreen} />
          <Stack.Screen name="ChooseUserType" component={ChooseUserTypeScreen} />
          <Stack.Screen name="GetStarted" component={GetStartedScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          <Stack.Screen name="JoinOrganization" component={JoinOrganizationScreen} />
          <Stack.Screen name="ImageViewer" component={ImageViewerScreen} />
          <Stack.Screen name="Map" component={MapScreen} />
          <Stack.Screen name="Account" component={AccountScreen} />
          <Stack.Screen name="MyAccount" component={MyAccountScreen} />
          <Stack.Screen name="LegalInfo" component={LegalInfoScreen} />
          <Stack.Screen name="RideParticpants" component={RideParticpantsScreen} />
          <Stack.Screen name="AllowNotification" component={AllowNotificationScreen} />
          <Stack.Screen name="AllowLocation" component={AllowLocationScreen} />
          <Stack.Screen name="EmailLogin" component={EmailLoginScreen} />
          <Stack.Screen name="WebView" component={WebViewScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}

const setDefaultPreferences = async () => {
  const ridesFilter = await AsyncStorage.getItem('rides_filter')
  const dateLow = new Date(), dateHigh = new Date()
  dateHigh.setDate(dateLow.getDate() + 60)
  //if (ridesFilter == null) {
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
  /*} else {
    let parsed = JSON.parse(ridesFilter)
    parsed.rideDateLow = dateLow
    parsed.rideDateHigh = dateHigh
    AsyncStorage.setItem('rides_filter', JSON.stringify(parsed))
  }*/

  let settings = JSON.parse(await AsyncStorage.getItem('settings'))
  if (settings != null) {
    if (!settings.hasOwnProperty("onlyMyRides")) settings.onlyMyRides = false
    if (!settings.hasOwnProperty("onlyFriendRides")) settings.onlyFriendRides = false
    if (!settings.hasOwnProperty("bikeType")) settings.bikeType = 'road'
    if (!settings.hasOwnProperty("groupType")) settings.groupType = 'A'
    if (!settings.hasOwnProperty("avgSpd")) settings.avgSpd = 20
    if (!settings.hasOwnProperty("preferedDistLow")) settings.preferedDistLow = 0
    if (!settings.hasOwnProperty("preferedDistHigh")) settings.preferedDistHigh = 100
    if (!settings.hasOwnProperty("measureSystem")) settings.measureSystem = "metric"
    if (!settings.hasOwnProperty("use24Hour")) settings.use24Hour = true
  } else {
    settings = {}
    settings.onlyMyRides = false
    settings.onlyFriendRides = false
    settings.bikeType = 'road'
    settings.groupType = 'A'
    settings.avgSpd = 20
    settings.preferedDistLow = 0
    settings.preferedDistHigh = 100
    settings.measureSystem = "metric"
    settings.use24Hour = true
  }

  AsyncStorage.setItem('settings', JSON.stringify(settings))
}