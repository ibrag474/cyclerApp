import React from "react";
import { Image, Dimensions } from 'react-native';
import ImageZoom from 'react-native-image-pan-zoom';

export default class ImageViewerScreen extends React.Component {
    constructor(props) {
        super(props);
    }

    render() {
        return (
            <ImageZoom cropWidth={Dimensions.get('window').width}
                       cropHeight={Dimensions.get('window').height}
                       imageWidth={this.props.route.params.imageWidth}
                       imageHeight={this.props.route.params.imageHeight}>
                <Image style={{ width:this.props.route.params.imageWidth, height:this.props.route.params.imageHeight }}
                       source={this.props.route.params.source}/>
            </ImageZoom>
        )
    }
}