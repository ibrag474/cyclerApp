import * as React from 'react';
import { StyleSheet, View, Appearance as Appr, Dimensions } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Constants from "expo-constants";
import WebView from 'react-native-webview';
import BackBtn from '../../buttons/backButton';
import { BASE_URL } from '@env'

export default class MapScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = { token: null }
    }

    async componentDidMount() {
        let token = await SecureStore.getItemAsync('accessToken')
        this.setState({ token: token })
    }

    handleMessage(data) {
        this.navigation.navigate(this.props.route.params.screen, { startPoint: data })
    }

    render() {
        if (this.state.token != null) {
            return (
                <View style={{ height: "100%" }}>
                    <BackBtn onPress={() => this.navigation.goBack()} />
                    <View style={styles.container}>
                        <WebView
                            style={styles.webView}
                            source={{
                                uri: BASE_URL + "rides/gpx?id="
                                    + this.props.route.params.rideId,
                                headers: {
                                    token: this.state.token,
                                    clientVersion: Constants.manifest.version
                                }
                            }}
                            javaScriptEnabled={true}
                            domStorageEnabled={true}
                            allowFileAccess={true}
                            allowUniversalAccessFromFileURLs={true}
                            allowingReadAccessToURL={true}
                            mixedContentMode={'always'}
                            onMessage={(message) => {
                                this.handleMessage(JSON.parse(message.nativeEvent.data))
                            }}
                        />
                    </View>
                </View>
            )
        } else {
            return <View style={{ height: "100%" }}>
                <BackBtn onPress={() => this.navigation.goBack()} />
            </View>
        }

    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        alignItems: 'center',
        justifyContent: 'center',
    },

    webView: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
});