import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import BackBtn from '../buttons/backButton'


export default function WebViewScreen(props) {
    return (
        <View style={{ width: "100%", height: "100%" }}>
            <BackBtn onPress={() => props.navigation.goBack()} />
            <WebView
                style={{ width: "100%", height: "100%" }}
                source={{ uri: props.route.params.uri }}
            />
        </View>
    )
}