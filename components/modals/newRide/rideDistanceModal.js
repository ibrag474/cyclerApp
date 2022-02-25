import React from 'react';
import { StyleSheet, View, Text, Appearance as Appr } from 'react-native';
import CloseableModal from '../CloseableModal';
import Slider from '../../sliders/slider';
import i18n from "../../../i18n";
import Button from '../../buttons/button';
import UnitConverter from '../../../utils/UnitConverter';

export default class RideDistanceModal extends React.Component {
    constructor(props) {
        super(props)
        /*
        this.props.visible
        this.props.title
        this.props.onSubmit
        */
        this.state = { distance: 0, ucInit: false }
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.setState({ ucInit: true })
    }

    render() {
        let modalView
        if (this.state.ucInit) {
            modalView = <View style={styles.modalView}>
            <View style={styles.modalHeader}>
                <Text style={styles.title}>{this.props.title}</Text>
            </View>
            <View
                style={{
                    flexDirection: 'row',
                    width: '100%',
                    height: 50,
                    backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A"
                }}>
                <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                <Text style={styles.optionValue}>{
                    `${this.uc.convert("distance", this.state.distance)}`
                    + ` ${this.uc.getUnitTitle("distance")}`
                }</Text>
            </View>
            <Slider
                min={0}
                max={500000}
                step={5000}
                defaultValue={this.state.distance}
                onValueChanged={(value) => {
                    this.setState({ distance: value })
                }}
            />
            <View style={{ flexDirection: "column", alignItems: "center" }}>
                <Button style={styles.button} title={"Ok"} onPress={() => { this.props.onSubmit(this.state.distance) }} />
            </View>
        </View>
        }

        return (
            <CloseableModal
                visible={this.props.visible}
                onRequestClose={() => { this.props.onClose() }}
                onDismiss={() => { this.props.onClose() }} >
                    {modalView}
            </CloseableModal>
        )
    }
}

const styles = StyleSheet.create({
    viewWrapper: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.2)",
    },

    modalView: {
        position: "absolute",
        top: "35%",
        left: "10%",
        right: "10%",
        elevation: 5,
        width: '80%',
        height: 220,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
        borderRadius: 7,
    },

    modalHeader: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#2c5238",
        paddingVertical: 13,
        borderTopLeftRadius: 7,
        borderTopRightRadius: 7,
        width: "100%"
    },

    button: {
        width: 80,
        height: 40,
        backgroundColor: Appr.getColorScheme() === "light" ? "#589F6F" : "#3c6b4b",
    },

    space: {
        width: 10,
    },

    title: {
        textAlign: "center",
        fontSize: 24,
        color: "#fff"
    },

    optionTitle: {
        fontSize: 16,
        top: 13,
        left: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    optionValue: {
        position: 'absolute',
        top: 13,
        right: 20,
        fontSize: 16,
        fontWeight: '200',
        opacity: 0.5,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },
});