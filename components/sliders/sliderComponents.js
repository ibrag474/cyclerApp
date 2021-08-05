import React from 'react';
import { StyleSheet, View } from 'react-native';

export const Thumb = () => {
    return (
        <View style={styles.thumb} />
    );
};

export const Rail = () => {
    return (
        <View style={styles.rail} />
    );
};

export const RailSelected = () => {
    return (
        <View style={styles.railSelected} />
    );
};

export const renderThumb = () => <Thumb />;
export const renderRail = () => <Rail />;
export const renderRailSelected = () => <RailSelected />;

export const styles = StyleSheet.create({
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
        opacity: 0
    },
});