import * as React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import WebView from 'react-native-webview';
import MapHtml from './map'

const INJECTED_JAVASCRIPT = (lat, lng) => (`
  var mymap = L.map('mapid', {attributionControl: false}).setView([${lat}, ${lng}], 13);
  L.tileLayer('https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token={accessToken}', {
  maxZoom: 18,
  id: 'mapbox/streets-v11',
  tileSize: 512,
  zoomOffset: -1,
  accessToken: 'pk.eyJ1IjoiaWJyYWc0NzQiLCJhIjoiY2ttMmJ0Y2R6NDR4dzJ1bnd5YnFldHllMSJ9.75ta8RQLbadHp97GqhZahQ'
  }).addTo(mymap);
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
    this.navigation.navigate('NewRide', { startPoint: data })
  }

  render() {
    return (
      <View style={styles.container}>
        <WebView
          style={styles.map}
          source={{html: MapHtml}}
          injectedJavaScript={INJECTED_JAVASCRIPT(54.683, 25.283)}
            onMessage={(message) => { 
                this.handleMessage(JSON.parse(message.nativeEvent.data))
            }}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
});
