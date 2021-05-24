import React from 'react';
import { WebView } from 'react-native-webview';
import { connectStrava } from '../../../api/userApi';


const STRAVA_CLIENT_ID = 65655;
//const REDIRECT_URI = "http://cyqler.com/api/auth/connect_strava";
const REDIRECT_URI = "http://192.168.1.15:8080/auth/connect_strava";
const RESPONSE_TYPE = "code";
const SCOPE = "read_all";

const INJECTED_JAVASCRIPT = `(function() {
    if (window.location.hostname === "192.168.1.15") {
        let params = (new URL(window.location)).searchParams;
        let code = params.get('code');
        let scope = params.get('scope');
        let error = params.get('error');
        if (error == null)
            window.ReactNativeWebView.postMessage(JSON.stringify({"code": code, "scope": scope}));
        else 
            window.ReactNativeWebView.postMessage(JSON.stringify({"error": error}));
    }
})();`;

export default class StravaLoginScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    handleRedirectFromStrava(data) {
        if (data.error == undefined) {
            connectStrava(data)
            .then(res => {
                if (this.props.route.params.from == undefined) {
                    this.navigation.goBack()
                } else {
                    this.navigation.navigate(this.props.route.params.from, { auth: true })
                }
            })
            .catch(err => {
                if (this.props.route.params.from == undefined) {
                    this.navigation.goBack()
                } else {
                    this.navigation.navigate(this.props.route.params.from, { auth: false })
                }
            })
        } else {
            alert(data.error)
            if (this.props.route.params.from == undefined) {
                this.navigation.goBack()
            } else {
                this.navigation.navigate(this.props.route.params.from, { auth: false })
            }
        }
    }

    render() {
        return <WebView
            source={
                {
                    uri: `https://www.strava.com/oauth/authorize?`
                        + `client_id=${STRAVA_CLIENT_ID}`
                        + `&redirect_uri=${REDIRECT_URI}`
                        + `&response_type=${RESPONSE_TYPE}`
                        + `&scope=${SCOPE}`
                }
            }
            injectedJavaScript={INJECTED_JAVASCRIPT}
            onMessage={(message) => { 
                this.handleRedirectFromStrava(JSON.parse(message.nativeEvent.data))
            }}
            userAgent="Mozilla/5.0 (Linux; Android 4.1.1; Galaxy Nexus Build/JRO03C) AppleWebKit/535.19 (KHTML, like Gecko) Chrome/18.0.1025.166 Mobile Safari/535.19"
        />;
    }
}