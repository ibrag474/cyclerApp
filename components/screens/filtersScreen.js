import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import ToggleSwitch from '../switch';
import SelectionList from '../picker';
import RangeSlider from '../rangeSlider';
import DateTimePicker from '@react-native-community/datetimepicker';
import TextInputModal from '../modals/textInputModal';

export default class Filters extends React.Component {
    constructor(props) {
        super(props)
        this.flipOnlyMyRidesToggle = this.flipOnlyMyRidesToggle.bind(this)
        this.navigation = this.props.navigation
        this.state = {
            onlyMyRides: false,
            bikeType: '',
            bikeTypes: [
                { label: "Road", value: "road" },
                { label: "MTB", value: "mtb" },
            ],
            groupType: '',
            groupTypes: [
                { label: "Man", value: "man" },
                { label: "Woman", value: "woman" },
            ],
            maxStartDist: '10',
            low: 30,
            high: 80, // name more specifically later
            //UI states
            isModalVisible: false,
            isDatePickerVisible: false
        }
    }

    componentDidMount() {

    }

    flipOnlyMyRidesToggle() {
        this.setState({ onlyMyRides: !this.state.onlyMyRides })
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <ToggleSwitch isEnabled={this.state.onlyMyRides} changeState={this.flipOnlyMyRidesToggle}
                    title="All Rides / My Rides" />
            },
            {
                id: '2', component: <SelectionList
                    title="Bike types"
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.setState({ bikeType: itemValue }) }} />
            },
            {
                id: '3', component: <SelectionList
                    title="Prefered group type"
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.setState({ groupType: itemValue }) }} />
            },

            {
                id: '4', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Max start distance</Text>
                        <Text style={styles.optionValue}>{this.state.maxStartDist}km</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '5', component: <RangeSlider
                    min={0}
                    max={100}
                    step={1}
                    low={this.state.low}
                    high={this.state.high}
                    onValueChanged={(low, high) => this.setState({ low: low, high: high })}
                />
            },
            {
                id: '6', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDatePickerVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Ride date</Text>
                        <Text style={styles.optionValue}>{this.state.maxStartDist}km</Text>
                    </View>
                </TouchableNativeFeedback>
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={"Filters"} navigation={this.navigation}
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
                visible={this.state.isModalVisible}
                defaultValue={this.state.maxStartDist}
                onSubmit={(value) => { this.setState({ maxStartDist: value, isModalVisible: false }) }}
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title="Max start distance"
            />

            {this.state.isDatePickerVisible && (
                <DateTimePicker
                    testID="dateTimePicker"
                    value={new Date()}
                    mode="date"
                    is24Hour={true}
                    display="default"
                    //onChange={onChange}
                />
            )}
        </View>
    }
} // transfer modal to separeate file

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