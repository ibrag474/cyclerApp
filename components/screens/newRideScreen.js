import React from 'react';
import { StyleSheet, View, FlatList, Text, TextInput, TouchableNativeFeedback } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import ToggleSwitch from '../switch';
import SelectionList from '../picker';
import TextInputModal from '../modals/textInputModal';
import DatePicker from '../datePicker';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default class NewRideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.flipOnlyMyRidesToggle = this.flipOnlyMyRidesToggle.bind(this);
        this.flipOnlyFriendRidesToggle = this.flipOnlyFriendRidesToggle.bind(this);
        this.handleRideDate = this.handleRideDate.bind(this);
        this.handleRideTime = this.handleRideTime.bind(this);
        this.navigation = this.props.navigation;
        this.defDate = new Date();
        this.state = {
            onlyFriends: false,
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
            avgSpd: 32,
            distance: 30,
            duration: 90,
            date: this.defDate,
            time: this.defDate,
            rideTitle: '',
            //UI states
            isAvgSpdModalVisible: false,
            isDistModalVisible: false,
            isDurModalVisible: false,
            isRideDatePickerVisible: false,
            isRideTimePickerVisible: false,
            isRideTitleModalVisible: false,
        }
    }

    componentDidMount() {
        const dateLow = new Date(), dateHigh = new Date()
        dateHigh.setDate(dateLow.getDate() + 7)
        this.setState({ rideDateLow: dateLow, rideDateHigh: dateHigh })
    }

    flipOnlyMyRidesToggle() {
        this.setState({ onlyMyRides: !this.state.onlyMyRides });
    }

    flipOnlyFriendRidesToggle() {
        this.setState({ onlyFriendRides: !this.state.onlyFriendRides });
    }

    handleRideDate(date) {
        if (date) {
            this.setState({
                date: date,
                isRideDatePickerVisible: false,
            });
        } else {
            this.setState({ isRideDatePickerVisible: false });
        }
    }

    handleRideTime(time) {
        if (time) {
            this.setState({
                time: time,
                isRideTimePickerVisible: false,
            });
        } else {
            this.setState({ isRideTimePickerVisible: false });
        }
    }

    render() {
        const rideDate = new Date(this.state.date);
        const rideTime = new Date(this.state.time).toLocaleTimeString().split(':');
        let optionsList = [
            {
                id: '1', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Import a map from Strava...</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '2', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isAvgSpdModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Average speed</Text>
                        <Text style={styles.optionValue}>{`${this.state.avgSpd} km/h`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDistModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Distance</Text>
                        <Text style={styles.optionValue}>{`${this.state.distance} km/h`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '4', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isDurModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Duration</Text>
                        <Text style={styles.optionValue}>{`${(this.state.duration / 60).toFixed(1)} h`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '5', component: <SelectionList
                    title="Group type"
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.setState({ groupType: itemValue }) }} />
            },
            {
                id: '6', component: <SelectionList
                    title="Prefered bike type"
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.setState({ bikeType: itemValue }) }} />
            },
            {
                id: '7', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideDatePickerVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Date</Text>
                        <Text style={styles.optionValue}>{`${months[rideDate.getMonth()]} ${rideDate.getDate()}`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '8', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideTimePickerVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Time</Text>
                        <Text style={styles.optionValue}>{`${rideTime[0]}:${rideTime[1]}`}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '9', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Picture</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '10', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Picture</Text>
                    <Text style={styles.optionValue}>Select from map...</Text>
                </View>
            },
            {
                id: '11', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Ride name</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '12', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isRideTitleModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>
                            {this.state.rideTitle ? this.state.rideTitle : 'Add name...'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '13', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Visibility</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '14', component: <ToggleSwitch isEnabled={this.state.onlyFriendRides} changeState={this.flipOnlyFriendRidesToggle}
                    title="Friend Rides Only" />
            },
            {
                id: '15', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Comments</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '16', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Add comments</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },

        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={"New Ride"} navigation={this.navigation}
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
                visible={this.state.isAvgSpdModalVisible}
                defaultValue={this.state.avgSpd}
                onSubmit={(value) => { this.setState({ avgSpd: value, isAvgSpdModalVisible: false }) }}
                onClose={() => { this.setState({ isAvgSpdModalVisible: false }) }}
                title="Average speed"
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isDistModalVisible}
                defaultValue={this.state.distance}
                onSubmit={(value) => { this.setState({ distance: value, isDistModalVisible: false }) }}
                onClose={() => { this.setState({ isDistModalVisible: false }) }}
                title="Distance"
            />
            <TextInputModal
                type={"numeric"}
                visible={this.state.isDurModalVisible}
                defaultValue={this.state.duration}
                onSubmit={(value) => { this.setState({ duration: (value * 60), isDurModalVisible: false }) }}
                onClose={() => { this.setState({ isDurModalVisible: false }) }}
                title="Duration"
            />
            <TextInputModal
                placeholder={"Name your ride..."}
                type={"default"}
                visible={this.state.isRideTitleModalVisible}
                defaultValue={this.state.rideTitle}
                onSubmit={(value) => { this.setState({ rideTitle: value, isRideTitleModalVisible: false }) }}
                onClose={() => { this.setState({ isRideTitleModalVisible: false }) }}
                title="Ride name"
            />
            <DatePicker
                visible={this.state.isRideDatePickerVisible}
                mode={"date"}
                onChange={(date) => { this.handleRideDate(date) }}
            />
            <DatePicker
                visible={this.state.isRideTimePickerVisible}
                mode={"time"}
                onChange={(time) => { this.handleRideTime(time) }}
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
    },

    textInput: {
        width: "100%",
        borderRadius: 5,
        paddingVertical: 0,
        paddingHorizontal: 20,
    },
});