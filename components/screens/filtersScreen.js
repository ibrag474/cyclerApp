import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import ToggleSwitch from '../switch';
import SelectionList from '../picker';
import RangeSlider from '../rangeSlider';
import TextInputModal from '../modals/textInputModal';
import DatePicker from '../datePicker';
import i18n from "../../i18n";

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
        this.navigation = this.props.navigation
        this.state = {
            onlyMyRides: false,
            onlyFriendRides: false,
            bikeType: '',
            bikeTypes: [
                { label: i18n.t("road"), value: "road" },
                { label: i18n.t("mtb"), value: "mtb" },
            ],
            groupType: '',
            groupTypes: [
                { label: i18n.t("man"), value: "man" },
                { label: i18n.t("woman"), value: "woman" },
            ],
            maxStartDist: '10',
            avgSpdLow: 30,
            avgSpdHigh: 80,
            preferedDistLow: 30,
            preferedDistHigh: 100,
            rideTimeLow: 0,
            rideTimeHigh: 24,
            rideDateLow: '',
            rideDateHigh: '',
            //UI states
            isModalVisible: false,
            isRideDateLowPickerVisible: false,
            isRideDateHighPickerVisible: false,
        }
    }

    componentDidMount() {
        const dateLow = new Date(), dateHigh = new Date()
        dateHigh.setDate(dateLow.getDate() + 7)
        this.setState({rideDateLow: dateLow, rideDateHigh: dateHigh})
    }

    flipOnlyMyRidesToggle() {
        this.setState({ onlyMyRides: !this.state.onlyMyRides });
    }

    flipOnlyFriendRidesToggle() {
        this.setState({ onlyFriendRides: !this.state.onlyFriendRides });
    }

    handleRideDateLow(date) {
        if (date) {
            this.setState({
                rideDateLow: date,
                isRideDateLowPickerVisible: false,
                isRideDateHighPickerVisible: true
            });
        } else {
            this.setState({ isRideDateLowPickerVisible: false });
        }
    }

    handleRideDateHigh(date) {
        if (date) {
            this.setState({
                rideDateHigh: date,
                isRideDateHighPickerVisible: false
            });
        } else {
            this.setState({ isRideDateHighPickerVisible: false });
        }
    }

    render() {
        const rideDateLow = new Date(this.state.rideDateLow);
        const rideDateHigh = new Date(this.state.rideDateHigh);
        let optionsList = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("maxStartDist")}</Text>
                        <Text style={styles.optionValue}>{this.state.maxStartDist}km</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '2', component: <SelectionList
                    title={i18n.t("groupType")}
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.setState({ groupType: itemValue }) }} />
            },
            {
                id: '3', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                    <Text style={styles.optionValue}>{this.state.avgSpdLow} - {this.state.avgSpdHigh} km/h</Text>
                </View>
            },
            {
                id: '4', component: <RangeSlider
                    min={0}
                    max={100}
                    step={1}
                    low={this.state.avgSpdLow}
                    high={this.state.avgSpdHigh}
                    onValueChanged={(low, high) => this.setState({ avgSpdLow: low, avgSpdHigh: high })}
                />
            },
            {
                id: '5', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                    <Text style={styles.optionValue}>{this.state.preferedDistLow} - {this.state.preferedDistHigh}km</Text>
                </View>
            },
            {
                id: '6', component: <RangeSlider
                    min={0}
                    max={150}
                    step={1}
                    low={this.state.preferedDistLow}
                    high={this.state.preferedDistHigh}
                    onValueChanged={(low, high) => this.setState({ preferedDistLow: low, preferedDistHigh: high })}
                />
            },
            {
                id: '7', component: <SelectionList
                    title={i18n.t("prefBikeType")}
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.setState({ bikeType: itemValue }) }} />
            },
            {
                id: '8', component: <ToggleSwitch isEnabled={this.state.onlyMyRides} changeState={this.flipOnlyMyRidesToggle}
                    title={i18n.t("allMyRides")} />
            },
            {
                id: '9', component: <TouchableNativeFeedback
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
                id: '10', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("time")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.rideTimeLow}:00 - ${this.state.rideTimeHigh}:00`}</Text>
                </View>
            },
            {
                id: '11', component: <RangeSlider
                    min={0}
                    max={24}
                    step={1}
                    low={this.state.rideTimeLow}
                    high={this.state.rideTimeHigh}
                    onValueChanged={(low, high) => { this.setState({ rideTimeLow: low, rideTimeHigh: high }) }}
                />
            },
            {
                id: '12', component: <ToggleSwitch isEnabled={this.state.onlyFriendRides} changeState={this.flipOnlyFriendRidesToggle}
                    title={i18n.t("friendRidesOnly")} />
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={i18n.t("filterTitle")} navigation={this.navigation}
                    icon={filterIcon} />}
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
                defaultValue={this.state.maxStartDist}
                onSubmit={(value) => { this.setState({ maxStartDist: value, isModalVisible: false }) }}
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title={i18n.t("maxStartDist")}
            />
            <DatePicker
                visible={this.state.isRideDateLowPickerVisible}
                mode={"date"}
                onChange={(date) => { this.handleRideDateLow(date) }}
            />
            <DatePicker
                visible={this.state.isRideDateHighPickerVisible}
                mode={"date"}
                onChange={(date) => { this.handleRideDateHigh(date) }}
            />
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
    }
});