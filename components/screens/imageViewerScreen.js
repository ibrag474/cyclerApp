import React from "react";
import { Image, Dimensions, View, Appearance as Appr } from 'react-native';
import ImageZoom from 'react-native-image-pan-zoom';
import BackBtn from '../buttons/backButton'

export default class ImageViewerScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
    }

    render() {
        return (
            <View style={{
                backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
            }}>
                <BackBtn onPress={() => this.navigation.goBack()} />
                <ImageZoom
                    cropWidth={Dimensions.get('window').width}
                    cropHeight={Dimensions.get('window').height}
                    imageWidth={this.props.route.params.imageWidth}
                    imageHeight={this.props.route.params.imageHeight}
                    enableCenterFocus={false}
                    minScale={0.32}
                    maxScale={1.5}
                    centerOn={{ x: 0, y: 0, scale: 0.32, duration: 0.1 }}>
                    <Image style={{ width: this.props.route.params.imageWidth, height: this.props.route.params.imageHeight }}
                        source={this.props.route.params.source} />
                </ImageZoom>
            </View >
        )
    }
}