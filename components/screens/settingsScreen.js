import React from 'react';
import { StyleSheet, Text, View, FlatList, TouchableNativeFeedback } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import RangeSlider from '../rangeSlider';
import TextInputModal from '../modals/textInputModal';
import SelectionList from '../picker';
import ToggleSwitch from '../switch';

export default class Settings extends React.Component {
    constructor(props) {
        super(props);
        this.handleShowMyDistToFriendsToggle = this.handleShowMyDistToFriendsToggle.bind(this);
        this.handleShowEmergencyPhoneToggle = this.handleShowEmergencyPhoneToggle.bind(this);
        this.state = {
            preferedDistLow: 30,
            preferedDistHigh: 100,
            avgSpd: 30,
            groupType: '',
            groupTypes: [
                { label: "Man", value: "man" },
                { label: "Woman", value: "woman" },
            ],
            bikeType: '',
            bikeTypes: [
                { label: "Road", value: "road" },
                { label: "MTB", value: "mtb" },
            ],
            showMyDistForFriends: false,
            showEmergencyPhone: false,
            //UI states
            isModalVisible: false,
        };
    }

    handleShowMyDistToFriendsToggle() {
        this.setState({ showMyDistForFriends: !this.state.showMyDistForFriends });
    }

    handleShowEmergencyPhoneToggle() {
        this.setState({ showEmergencyPhone: !this.state.showEmergencyPhone });
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>Prefered distance</Text>
                    <Text style={styles.optionValue}>{this.state.preferedDistLow} - {this.state.preferedDistHigh}km</Text>
                </View>
            },
            {
                id: '2', component: <RangeSlider
                    min={0}
                    max={150}
                    step={1}
                    low={this.state.preferedDistLow}
                    high={this.state.preferedDistHigh}
                    onValueChanged={(low, high) => this.setState({ preferedDistLow: low, preferedDistHigh: high })}
                />
            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Average speed</Text>
                        <Text style={styles.optionValue}>{this.state.avgSpd} km/h</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '4', component: <SelectionList
                    title="Prefered group type"
                    items={this.state.groupTypes}
                    updateSelection={(itemValue) => { this.setState({ groupType: itemValue }) }} />
            },
            {
                id: '5', component: <SelectionList
                    title="Prefered bike type"
                    items={this.state.bikeTypes}
                    updateSelection={(itemValue) => { this.setState({ bikeType: itemValue }) }} />
            },
            {
                id: '6', component: <ToggleSwitch isEnabled={this.state.showMyDistForFriends}
                    changeState={this.handleShowMyDistToFriendsToggle}
                    title="Show my distance to my friends" />
            },
            {
                id: '7', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Notifications</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '8', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Account</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '9', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Statistics</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '10', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View>
                        <View
                            style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                            <Text style={styles.optionTitle}>Upgrade to Gold</Text>
                            <Text style={styles.optionValue}>{'>'}</Text>
                        </View>
                        <View
                            style={{ flexDirection: 'column', width: '100%', height: 120 }}
                        >
                            <Text style={styles.goldTitle}>Gold benefits:</Text>
                            <Text style={styles.goldBenefs}>{'< Start a ride anywhere in the world >'}</Text>
                        </View>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '11', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Restore Purchase</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '12', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Privacy policy</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '13', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Terms of Service</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '14', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Contact us</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '15', component: <TouchableNativeFeedback
                    onPress={() => { }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>Language</Text>
                        <Text style={styles.optionValue}>{'>'}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '16', component: <ToggleSwitch isEnabled={this.state.showEmergencyPhone}
                    changeState={this.handleShowEmergencyPhoneToggle}
                    title="Share emergency phone number" />
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={"Settings"} navigation={this.props.navigation}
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
                onSubmit={(value) => { this.setState({ avgSpd: value, isModalVisible: false }) }}
                onClose={() => { this.setState({ isModalVisible: false }) }}
                title="Average speed"
            />
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#589F6F',
    },

    flatList: {
        backgroundColor: '#fff',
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

    goldTitle: {
        width: '100%',
        textAlign: 'center',
        fontSize: 20,
        marginBottom: 17,
    },

    goldBenefs: {
        backgroundColor: '#cf9630',
        color: '#fff',
        textAlign: 'center',
        fontSize: 16,
        height: 50,
        width: '90%',
        borderRadius: 25,
        paddingTop: 13,
        alignSelf: 'center'
    }
});