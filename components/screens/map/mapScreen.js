import * as React from 'react';
import { StyleSheet, View, Dimensions, Appearance as Appr } from 'react-native';
import WebView from 'react-native-webview';
import BackBtn from '../../buttons/backButton';
import MapHtml from './map'

const mapColorScheme = Appr.getColorScheme() === "light" ? "mapbox/streets-v11" : "mapbox/dark-v10"

const INJECTED_JAVASCRIPT = (lat, lng, tpoints) => (`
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
  L.marker([${lat}, ${lng}], {icon: greenIcon}).addTo(mymap);
  mymap.on('click', function(ev) {
    window.ReactNativeWebView.postMessage(JSON.stringify(ev.latlng));
  });
`);

export default class MapScreen extends React.Component {
  constructor(props) {
    super(props)
    this.navigation = this.props.navigation
  }

  handleMessage(data) {
    if (!this.props.route.params.readOnly)
      this.navigation.navigate(this.props.route.params.screen, { startPoint: data })
  }

  render() {
    return (
      <View style={{ height: "100%" }}>
        <BackBtn onPress={() => this.navigation.goBack()} />
        <View style={styles.container}>
          <WebView
            style={styles.map}
            source={{ html: MapHtml }}
            injectedJavaScript={
              INJECTED_JAVASCRIPT(
                this.props.route.params.start_lat,
                this.props.route.params.start_lng,
                this.props.route.params.trackpoints
              )
            }
            onMessage={(message) => {
              this.handleMessage(JSON.parse(message.nativeEvent.data))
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
});
