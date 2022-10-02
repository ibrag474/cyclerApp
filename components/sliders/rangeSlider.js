import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from 'rn-range-slider';

const Thumb = () => {
    return (
        <View style={styles.thumb} />
    );
};

const Rail = () => {
    return (
        <View style={styles.rail} />
    );
};

const RailSelected = () => {
    return (
        <View style={styles.railSelected} />
    );
};

const renderThumb = () => <Thumb />;
const renderRail = () => <Rail />;
const renderRailSelected = () => <RailSelected />;

export default class RangeSlider extends React.Component {
    constructor(props) {
        super(props) //min, max, low, high, step, onValueChanged, (minRange)
        this.minRange = this.props.minRange ? this.props.minRange : 0 
    }

    render() {
        return <View style={styles.container}>
            <Slider
                style={styles.slider}
                min={this.props.min}
                max={this.props.max}
                low={this.props.low}
                high={this.props.high}
                step={this.props.step}
                renderThumb={renderThumb}
                renderRail={renderRail}
                renderRailSelected={renderRailSelected}
                onValueChanged={(low, high, fromUser) => {
                    if (fromUser) {
                        if ((high - low) > this.minRange) {
                            this.props.onValueChanged(low, high)  
                        } else if (high == low && high == this.props.min) {
                            this.props.onValueChanged(null, null)
                        }                      
                    }
                }}
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        height: 50,

    },

    slider: {
        position: 'absolute',
        top: 13,
        left: 60,
        right: 60
    },

    thumb: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#7f7f7f',
        backgroundColor: '#ffffff',
    },

    rail: {
        flex: 1,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#707070',
    },

    railSelected: {
        height: 4,
        backgroundColor: '#707070',
        borderRadius: 2,
    },
});