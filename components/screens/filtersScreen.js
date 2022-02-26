import React from 'react';
import {
    StyleSheet, View, FlatList, Text, TouchableNativeFeedback, BackHandler,
    Appearance as Appr
} from 'react-native';
import Header from '../headers/headerWIcon';
import FilterIcon from '../../icons/filter';
import SelectionList from '../picker';
import RangeSlider from '../sliders/rangeSlider';
import TextInputModal from '../modals/textInputModal';
import DatePicker from '../datePicker';
import i18n from "../../i18n";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '../sliders/slider';
import SelectionListModal from '../../components/modals/newRide/selectionListModal';
import UnitConverter from '../../utils/UnitConverter';
import TimeConverter from '../../utils/TimeConverter';


const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

export default class Filters extends React.Component {
    constructor(props) {
        super(props)
        this.handleRideDateLow = this.handleRideDateLow.bind(this)
        this.handleRideDateHigh = this.handleRideDateHigh.bind(this)
        this.updatePrefs = this.updatePrefs.bind(this)
        this.onBackPress = this.onBackPress.bind(this)
        this.resetFilter = this.resetFilter.bind(this)
        this.navigation = this.props.navigation
        this.state = {
            prefs: {
                bikeType: null,
                groupType: null,
                maxStartDist: 0,
                avgSpdLow: null,
                avgSpdHigh: null,
                preferedDistLow: null,
                preferedDistHigh: null,
                rideTimeLow: null,
                rideTimeHigh: null,
                rideDateLow: null,
                rideDateHigh: null,
                wattsKgLow: null,
                wattsKgHigh: null
            },
            bikeTypes: [
                { label: i18n.t("all"), value: null },
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
                { label: "Gravel", value: "gravel" },
                { label: "Touring", value: "touring" },
            ],
            groupTypes: [
                { label: i18n.t("all"), value: null },
                { label: i18n.t("man"), value: "M" },
                { label: i18n.t("woman"), value: "W" },
            ],
            ucInit: false,
            filtersChanged: false,
            //UI states
            isModalVisible: false,
            isRideDateLowPickerVisible: false,
            isRideDateHighPickerVisible: false,
            isRideGroupTypeModalVisible: false,
            isRideBikeTypeModalVisible: false,
        }
    }

    async componentDidMount() {
        this.uc = await new UnitConverter.init()
        this.tc = await new TimeConverter.init()
        let prefs = await AsyncStorage.getItem('rides_filter')
        this.setState({ prefs: JSON.parse(prefs), ucInit: true })
        BackHandler.addEventListener('hardwareBackPress', this.onBackPress);
    }

    async resetFilter() {
        const dateLow = new Date(), dateHigh = new Date()
        dateHigh.setDate(dateLow.getDate() + 7)
        this.updatePrefs({
            onlyMyRides: false,
            onlyFriendRides: false,
            bikeType: null,
            groupType: null,
            maxStartDist: 100,
            avgSpdLow: null,
            avgSpdHigh: null,
            preferedDistLow: null,
            preferedDistHigh: null,
            rideTimeLow: 0,
            rideTimeHigh: 24,
            rideDateLow: dateLow,
            rideDateHigh: dateHigh,
            wattsKgLow: null,
            wattsKgHigh: null,
        })
    }

    onBackPress() {
        this.navigation.navigate(
            this.props.route.params.parentScreen,
            { refresh: this.state.filtersChanged }
        )
        return true
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackPress);
    }

    handleRideDateLow(date) {
        if (date) {
            this.setState({ isRideDateLowPickerVisible: false })
            this.updatePrefs({ rideDateLow: date })
            this.setState({ isRideDateHighPickerVisible: true })
        } else {
            this.setState({ isRideDateLowPickerVisible: false })
        }
    }

    handleRideDateHigh(date) {
        if (date) {
            this.setState({
                isRideDateHighPickerVisible: false
            });
            this.updatePrefs({ rideDateHigh: date })
        } else {
            this.setState({ isRideDateHighPickerVisible: false });
        }
    }

    updatePrefs(items) {
        let newState = this.state.prefs
        for (let key in items) {
            if (items[key] !== "" && items[key] !== NaN)
                newState[key] = items[key]
        }
        AsyncStorage.setItem('rides_filter', JSON.stringify(newState))
        this.setState({ prefs: newState, filtersChanged: true })
    }

    render() {
        const rideDateLow = new Date(this.state.prefs.rideDateLow);
        const rideDateHigh = new Date(this.state.prefs.rideDateHigh);
        let optionsList = []
        if (this.state.ucInit) {
            optionsList = [
                {
                    id: '1', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("maxStartDist")}</Text>
                            <Text style={styles.optionValue}>{
                                `${this.uc.convert("distanceKm", this.state.prefs.maxStartDist)}`
                                + ` ${this.uc.getUnitTitle("distance")}`
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '2', component: <Slider
                        min={5}
                        max={100}
                        step={5}
                        defaultValue={this.state.prefs.maxStartDist}
                        onValueChanged={(value) => {
                            this.updatePrefs({ maxStartDist: value });
                        }}
                    />
                },
                {
                    id: '3', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideGroupTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("groupType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.groupTypes.find(bt => bt.value == this.state.prefs.groupType).label
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                /*{
                    id: '3', component: <SelectionList
                        title={i18n.t("groupType")}
                        defaultValue={this.state.prefs.groupType}
                        items={this.state.groupTypes}
                        updateSelection={(itemValue) => { this.updatePrefs({ groupType: itemValue }) }} />
                },*/
                {
                    id: '4', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                        <Text style={styles.optionValue}>
                            {this.uc.convert("speed", this.state.prefs.avgSpdLow)}
                            {" - "}
                            {this.state.prefs.avgSpdHigh > 40 ? `>${this.uc.convert("speed", 40)}` 
                            : this.uc.convert("speed", this.state.prefs.avgSpdHigh)}
                            {` ${this.uc.getUnitTitle("speed")}`}
                        </Text>
                    </View>
                },
                {
                    id: '5', component: <RangeSlider
                        min={10}
                        max={41}
                        step={1}
                        low={this.state.prefs.avgSpdLow}
                        high={this.state.prefs.avgSpdHigh}
                        onValueChanged={(low, high) => {
                            this.updatePrefs({ avgSpdLow: low, avgSpdHigh: high })
                        }}
                    />
                },
                {
                    id: '6', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                        <Text style={styles.optionValue}>
                            {this.uc.convert("distance", this.state.prefs.preferedDistLow)} 
                            {" - "} 
                            {this.uc.convert("distance", this.state.prefs.preferedDistHigh)}
                            {` ${this.uc.getUnitTitle("distance")}`}
                        </Text>
                    </View>
                },
                {
                    id: '7', component: <RangeSlider
                        min={0}
                        max={1000}
                        step={10}
                        low={this.state.prefs.preferedDistLow}
                        high={this.state.prefs.preferedDistHigh}
                        onValueChanged={(low, high) => this.updatePrefs({ preferedDistLow: low, preferedDistHigh: high })}
                    />
                },
                {
                    id: '8', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isDurModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>Watts/kg</Text>
                            <Text style={styles.optionValue}>
                                {this.state.prefs.wattsKgLow ? this.state.prefs.wattsKgLow / 10 : '-'}
                                -
                                {this.state.prefs.wattsKgHigh ? this.state.prefs.wattsKgHigh / 10 : '-'}
                            </Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '9', component: <RangeSlider
                        min={10}
                        max={50}
                        step={1}
                        low={this.state.prefs.wattsKgLow}
                        high={this.state.prefs.wattsKgHigh}
                        onValueChanged={(low, high) => {
                            this.updatePrefs({
                                wattsKgLow: low,
                                wattsKgHigh: high
                            })
                        }}
                    />
                },
                {
                    id: '10', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideBikeTypeModalVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("prefBikeType")}</Text>
                            <Text style={styles.optionValue}>{
                                this.state.bikeTypes.find(bt => bt.value == this.state.prefs.bikeType).label
                            }</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                /*{
                    id: '10', component: <SelectionList
                        title={i18n.t("prefBikeType")}
                        defaultValue={this.state.prefs.bikeType}
                        items={this.state.bikeTypes}
                        updateSelection={(itemValue) => { this.updatePrefs({ bikeType: itemValue }) }} />
                },*/
                {
                    id: '11', component: <TouchableNativeFeedback
                        onPress={() => { this.setState({ isRideDateLowPickerVisible: true }) }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                            <Text style={styles.optionValue}>{`${months[rideDateLow.getMonth()]} ${rideDateLow.getDate()}`} - {
                                `${months[rideDateHigh.getMonth()]} ${rideDateHigh.getDate()}`}</Text>
                        </View>
                    </TouchableNativeFeedback>
                },
                {
                    id: '12', component: <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("startTime")}</Text>
                        {
                            this.state.prefs.rideTimeLow != null ? <Text style={styles.optionValue}>
                                {`${this.tc.getHour(this.state.prefs.rideTimeLow)}`
                                +`:00 ${this.tc.getDayPart()} -`
                                +` ${this.tc.getHour(this.state.prefs.rideTimeHigh)}`+
                                `:00 ${this.tc.getDayPart()}`}
                            </Text> : <Text style={styles.optionValue}>
                                --:-- - --:--
                            </Text>
                        }
                    </View>
                },
                {
                    id: '13', component: <RangeSlider
                        min={0}
                        max={24}
                        step={1}
                        low={this.state.prefs.rideTimeLow}
                        high={this.state.prefs.rideTimeHigh}
                        onValueChanged={(low, high) => {
                            this.updatePrefs({ rideTimeLow: low, rideTimeHigh: high })
                        }}
                    />
                },
                {
                    id: '14', component: <TouchableNativeFeedback
                        onPress={() => { this.resetFilter() }}
                        background={TouchableNativeFeedback.Ripple('#707070', true)}
                    >
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>{i18n.t("resetFilter")}</Text>
                            <Text style={styles.optionValue}></Text>
                        </View>
                    </TouchableNativeFeedback>
                },
            ]
        }

        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("filterTitle")} navigation={this.navigation}
                    passToPrevious={{ refresh: this.state.filtersChanged }} icon={
                        <FilterIcon style={styles.headerIcon} />
                    } />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={[{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20
                    }, styles.unequalOptionBackground]}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? styles.equalOptionBackground : styles.unequalOptionBackground}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isModalVisible}
                defaultValue={(this.state.prefs.maxStartDist).toString()}
                onSubmit={(value) => {
                    if (value) {
                        if (parseInt(value) <= 100)
                            this.updatePrefs({ maxStartDist: parseInt(value) })
                        this.setState({ isModalVisible: false })
                    }
                }
                }
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title={i18n.t("maxStartDist")}
            />
            <DatePicker
                visible={this.state.isRideDateLowPickerVisible}
                mode={"date"}
                value={new Date()}
                minimumDate={new Date()}
                onChange={(date) => { this.handleRideDateLow(date) }}
            />
            <DatePicker
                visible={this.state.isRideDateHighPickerVisible}
                mode={"date"}
                value={new Date()}
                minimumDate={new Date(this.state.prefs.rideDateLow)}
                onChange={(date) => { this.handleRideDateHigh(date) }} />
            <SelectionListModal
                visible={this.state.isRideGroupTypeModalVisible}
                title={i18n.t("groupType")}
                options={this.state.groupTypes}
                onClose={() => this.setState({ isRideGroupTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ groupType: value })
                    this.setState({
                        isRideGroupTypeModalVisible: false
                    })
                }} />
            <SelectionListModal
                visible={this.state.isRideBikeTypeModalVisible}
                title={i18n.t("prefBikeType")}
                options={this.state.bikeTypes}
                onClose={() => this.setState({ isRideBikeTypeModalVisible: false })}
                onSubmit={(value) => {
                    this.updatePrefs({ bikeType: value })
                    this.setState({ isRideBikeTypeModalVisible: false })
                }} />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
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

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});