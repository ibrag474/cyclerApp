import React from 'react';
import { WebView } from 'react-native-webview';
import { connectStrava } from '../../../api/userApi';
import { STRAVA_REDIRECT_URI } from '@env'
import * as Device from 'expo-device';

const STRAVA_CLIENT_ID = 65655;
const RESPONSE_TYPE = "code";
const SCOPE = "read_all";

const INJECTED_JAVASCRIPT = `(function() {
    if (window.location.hostname === "cyqler.com") {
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
                        + `&redirect_uri=${STRAVA_REDIRECT_URI}`
                        + `&response_type=${RESPONSE_TYPE}`
                        + `&scope=${SCOPE}`
                }
            }
            injectedJavaScript={INJECTED_JAVASCRIPT}
            onMessage={(message) => { 
                this.handleRedirectFromStrava(JSON.parse(message.nativeEvent.data))
            }}
            userAgent={`Mozilla/5.0 (Linux; ${Device.osName} ${Device.osVersion}; ${Device.modelName}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.104 Mobile Safari/537.36`}
        />;
    }
}