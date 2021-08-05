import React from 'react';
import { View } from 'react-native';
import Slider from 'rn-range-slider';
import { styles, renderThumb, renderRailSelected, renderRail } from './sliderComponents';

export default class SliderComponent extends React.Component {
    constructor(props) {
        super(props) //min, max, defaultValue, step, onValueChanged
    }

    render() {
        return <View style={[styles.container, this.props.disabled ? {opacity: 0.5} : {}]}>
            {
                this.props.disabled
            }
            <Slider
                style={styles.slider}
                min={this.props.min}
                max={this.props.max}
                low={this.props.defaultValue}
                step={this.props.step}
                disabled={this.props.disabled}
                renderThumb={renderThumb}
                renderRail={renderRail}
                renderRailSelected={renderRailSelected}
                disableRange={true}
                onValueChanged={(value, ignore, fromUser) => {
                    if (fromUser)
                        this.props.onValueChanged(value);
                }}
            />
        </View>
    }
}