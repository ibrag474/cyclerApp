import * as React from 'react';
import { StyleSheet, View, Dimensions, Appearance as Appr } from 'react-native';
import * as Device from 'expo-device';
import WebView from 'react-native-webview';
import BackBtn from '../../buttons/backButton';
import Button from '../../buttons/button';
import MapHtml from './map'
import i18n from '../../../i18n';

const mapColorScheme = Appr.getColorScheme() === "light" ? "mapbox/streets-v11" : "mapbox/dark-v10"

const INJECTED_JAVASCRIPT = (lat, lng, tpoints, readOnly) => (`
  var mymap = L.map('mapid', {attributionControl: false, zoomControl: false}).setView([${lat}, ${lng}], 13);
  var tpoints = [${tpoints}];
  if (tpoints.length > 4) {
    var pointList = [], i = 0;
    while (i < tpoints.length - 1) {
      pointList.push(new L.LatLng(tpoints[i], tpoints[i + 1]));
      i += 2;
    }
    new L.polyline(pointList, {
      color: 'red',
      weight: 3,
      opacity: 0.5,
      smoothFactor: 1
      
    }).addTo(mymap);
  }
  var greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
  L.control.zoom({
    position: 'bottomright'
  }).addTo(mymap);
  L.tileLayer('https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token={accessToken}', {
  maxZoom: 18,
  minZoom: 6,
  id: "${mapColorScheme}",
  tileSize: 512,
  zoomOffset: -1,
  accessToken: 'pk.eyJ1IjoiaWJyYWc0NzQiLCJhIjoiY2ttMmJ0Y2R6NDR4dzJ1bnd5YnFldHllMSJ9.75ta8RQLbadHp97GqhZahQ'
  }).addTo(mymap);
  mymap.on('click', function(ev) {
    //window.ReactNativeWebView.postMessage(JSON.stringify(ev.latlng));
  });

  var markerLocation = mymap.getCenter();
  var marker = L.marker(
    [markerLocation.lat, markerLocation.lng],
    {icon: greenIcon}
  ).addTo(mymap);
  if (${!readOnly}) {
    mymap.on('zoomend', (e) => {
      mymap.flyTo({
        center: markerLocation,
      });
      window.ReactNativeWebView.postMessage(JSON.stringify(markerLocation));
    });
  
    mymap.on('move', (e) => {
      markerLocation = mymap.getCenter();
      marker.setLatLng(markerLocation);
      window.ReactNativeWebView.postMessage(JSON.stringify(markerLocation));
    });
  }
`);

export default class MapScreen extends React.Component {
  constructor(props) {
    super(props)
    this.navigation = this.props.navigation
    this.state = {
      startPoint: {
        lat: this.props.route.params.start_lat,
        lng: this.props.route.params.start_lng
      }
    }
  }

  render() {
    return (
      <View style={{ height: "100%" }}>
        <BackBtn onPress={() => this.navigation.goBack()} />
        <View style={styles.buttonContainer}>
          {
            !this.props.route.params.readOnly ?
              <Button
                onPress={() => {
                  this.navigation.navigate(
                    this.props.route.params.screen,
                    { startPoint: this.state.startPoint }
                  )
                }}
                title={i18n.t("done")} /> : null
          }
        </View>
        <View style={styles.container}>
          <WebView
            style={styles.map}
            source={{ html: MapHtml }}
            injectedJavaScript={
              INJECTED_JAVASCRIPT(
                this.props.route.params.start_lat,
                this.props.route.params.start_lng,
                this.props.route.params.trackpoints,
                this.props.route.params.readOnly,
              )
            }
            onMessage={(message) => {
              const mapCenter = JSON.parse(message.nativeEvent.data)
              this.setState({ startPoint: { lat: mapCenter.lat, lng: mapCenter.lng } })
            }}
          />
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    alignItems: 'center',
    justifyContent: 'center',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  buttonContainer: {
    position: 'absolute',
    zIndex: 1,
    bottom: Device.manufacturer == "Apple" ? 30 : 20,
    height: 50,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    width: 32,
    height: 32
  }
});
