import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback, BackHandler } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import ToggleSwitch from '../switch';
import SelectionList from '../picker';
import RangeSlider from '../sliders/rangeSlider';
import TextInputModal from '../modals/textInputModal';
import DatePicker from '../datePicker';
import i18n from "../../i18n";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '../sliders/slider';
import Svg, { Path, Circle } from 'react-native-svg';

const months = [i18n.t("jan"), i18n.t("feb"), i18n.t("mar"), i18n.t("apr"),
i18n.t("may"), i18n.t("jun"), i18n.t("jul"), i18n.t("aug"),
i18n.t("sep"), i18n.t("oct"), i18n.t("nov"), i18n.t("dec")];

export default class Filters extends React.Component {
    constructor(props) {
        super(props)
        this.flipOnlyMyRidesToggle = this.flipOnlyMyRidesToggle.bind(this)
        this.flipOnlyFriendRidesToggle = this.flipOnlyFriendRidesToggle.bind(this)
        this.handleRideDateLow = this.handleRideDateLow.bind(this)
        this.handleRideDateHigh = this.handleRideDateHigh.bind(this)
        this.updatePrefs = this.updatePrefs.bind(this)
        this.onBackPress = this.onBackPress.bind(this)
        this.resetFilter = this.resetFilter.bind(this)
        this.navigation = this.props.navigation
        this.state = {
            prefs: {
                onlyMyRides: false,
                onlyFriendRides: false,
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
                watts_kg: null
            },
            bikeTypes: [
                { label: i18n.t("all"), value: "all" },
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
            ],
            groupTypes: [
                { label: i18n.t("all"), value: "A" },
                { label: i18n.t("man"), value: "M" },
                { label: i18n.t("woman"), value: "W" },
            ],
            filtersChanged: false,
            //UI states
            isModalVisible: false,
            isRideDateLowPickerVisible: false,
            isRideDateHighPickerVisible: false,
        }
    }

    async componentDidMount() {
        let prefs = await AsyncStorage.getItem('rides_filter')
        this.setState({ prefs: JSON.parse(prefs) })
        BackHandler.addEventListener('hardwareBackPress', this.onBackPress);
    }

    async resetFilter() {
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
            rideDateLow: null,
            rideDateHigh: null,
            watts_kg: null
        })
    }

    onBackPress() {
        this.navigation.navigate('Home', { refresh: this.state.filtersChanged })
        return true
    }

    componentWillUnmount() {
        BackHandler.removeEventListener('hardwareBackPress', this.onBackPress);
    }

    flipOnlyMyRidesToggle() {
        this.updatePrefs({ onlyMyRides: !this.state.onlyMyRides });
    }

    flipOnlyFriendRidesToggle() {
        this.updatePrefs({ onlyFriendRides: !this.state.onlyFriendRides })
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
            if (items[key] || items[key] == null)
                newState[key] = items[key]
        }
        AsyncStorage.setItem('rides_filter', JSON.stringify(newState))
        this.setState({ prefs: newState, filtersChanged: true })
    }

    render() {
        const rideDateLow = new Date(this.state.prefs.rideDateLow);
        const rideDateHigh = new Date(this.state.prefs.rideDateHigh);
        let optionsList = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("maxStartDist")}</Text>
                        <Text style={styles.optionValue}>{this.state.prefs.maxStartDist}km</Text>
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
                id: '3', component: <SelectionList
                    title={i18n.t("groupType")}
                    defaultValue={this.state.prefs.groupType}
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.updatePrefs({ groupType: itemValue }) }} />
            },
            {
                id: '4', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                    <Text style={styles.optionValue}>{this.state.prefs.avgSpdLow} - {this.state.prefs.avgSpdHigh} km/h</Text>
                </View>
            },
            {
                id: '5', component: <RangeSlider
                    min={0}
                    max={100}
                    step={1}
                    low={this.state.prefs.avgSpdLow}
                    high={this.state.prefs.avgSpdHigh}
                    onValueChanged={(low, high) => this.updatePrefs({ avgSpdLow: low, avgSpdHigh: high })}
                />
            },
            {
                id: '6', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                    <Text style={styles.optionValue}>{this.state.prefs.preferedDistLow} - {this.state.prefs.preferedDistHigh}
                        km</Text>
                </View>
            },
            {
                id: '7', component: <RangeSlider
                    min={0}
                    max={150}
                    step={1}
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
                        <Text style={styles.optionTitle}>W/kg</Text>
                        <Text style={styles.optionValue}>{this.state.prefs.watts_kg ? this.state.prefs.watts_kg / 10 : '-'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '9', component: <Slider
                    min={0}
                    max={100}
                    step={5}
                    defaultValue={this.state.prefs.watts_kg}
                    onValueChanged={(value) => { this.updatePrefs({ watts_kg: value }) }}
                />
            },
            {
                id: '10', component: <SelectionList
                    title={i18n.t("prefBikeType")}
                    defaultValue={this.state.prefs.bikeType}
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.updatePrefs({ bikeType: itemValue }) }} />
            },
            {
                id: '11', component: <ToggleSwitch isEnabled={this.state.prefs.onlyMyRides} changeState={this.flipOnlyMyRidesToggle}
                    title={i18n.t("allMyRides")} />
            },
            {
                id: '12', component: <TouchableNativeFeedback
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
                id: '13', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("time")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.prefs.rideTimeLow}:00 - ${this.state.prefs.rideTimeHigh}:00`}</Text>
                </View>
            },
            {
                id: '14', component: <RangeSlider
                    min={0}
                    max={24}
                    step={1}
                    low={this.state.prefs.rideTimeLow}
                    high={this.state.prefs.rideTimeHigh}
                    onValueChanged={(low, high) => { this.updatePrefs({ rideTimeLow: low, rideTimeHigh: high }) }}
                />
            },
            {
                id: '15', component: <ToggleSwitch isEnabled={this.state.onlyFriendRides} changeState={this.flipOnlyFriendRidesToggle}
                    title={i18n.t("friendRidesOnly")} />
            },
            {
                id: '16', component: <TouchableNativeFeedback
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
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("filterTitle")} navigation={this.navigation}
                    passToPrevious={{ refresh: this.state.filtersChanged }} icon={
                        <Svg style={styles.headerIcon}
                            viewBox="0 0 477.875 477.875"
                            fill="#fff"
                        >
                            <Path d={filterIcon} />
                        </Svg>
                    } />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={{
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20, backgroundColor: '#f1f1f1'
                    }}>
                        {item.component}
                    </View> :
                        <View style={index % 2 ? { backgroundColor: '#fff' } : { backgroundColor: '#f1f1f1' }}>
                            {item.component}
                        </View>
                }}
                keyExtractor={item => item.id}
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isModalVisible}
                defaultValue={(this.state.prefs.maxStartDist).toString()}
                onSubmit={(value) => { this.updatePrefs({ maxStartDist: parseInt(value) }); this.setState({ isModalVisible: false }) }}
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title={i18n.t("maxStartDist")}
            />
            <DatePicker
                visible={this.state.isRideDateLowPickerVisible}
                mode={"date"}
                minimumDate={new Date()}
                onChange={(date) => { this.handleRideDateLow(date) }}
            />
            <DatePicker
                visible={this.state.isRideDateHighPickerVisible}
                mode={"date"}
                minimumDate={new Date(this.state.prefs.rideDateLow)}
                onChange={(date) => { this.handleRideDateHigh(date) }} />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    optionTitle: {
        fontSize: 20,
        top: 10,
        left: 20
    },

    optionValue: {
        position: 'absolute',
        top: 10,
        right: 20,
        fontSize: 20,
        fontWeight: '200',
        opacity: 0.5
    },

    headerIcon: {
        height: 109,
        width: 109,
        alignItems: 'center',
        justifyContent: 'center',
    }
});