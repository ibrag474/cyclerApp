import React from 'react';
import { StyleSheet, View, FlatList, Modal, TextInput, Button } from 'react-native';
import Header from '../headers/headerWIcon';
import filterIcon from '../../icons/filter';
import ToggleSwitch from '../switch';
import SelectionList from '../picker';

export default class Filters extends React.Component {
    constructor(props) {
        super(props)
        this.flipOnlyMyRidesToggle = this.flipOnlyMyRidesToggle.bind(this)
        this.state = {
            onlyMyRides: false,
            bikeType: '',
            bikeTypes: [
                { label: "Road", value: "road" },
                { label: "MTB", value: "mtb" },
            ],
            groupType: '',
            groupTypes: [
                {label: "Man", value: "man"},
                {label: "Woman", value: "woman"},
            ],
            maxStartDist: 10,
            //UI states
            isModalVisible: false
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
                id: '4', component: <Button title="Show Modal" onPress={() => {this.setState({isModalVisible: true})}} /> 
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<Header title={"Filters"} navigation={this.navigation}
                    icon={filterIcon} />}
                style={styles.flatList}
                data={optionsList}
                renderItem={({ item, index }) => {
                    return index == 0 ? <View style={{borderTopLeftRadius: 20,
                        borderTopRightRadius: 20, backgroundColor: '#f1f1f1'}}>
                        {item.component}
                    </View> :
                    <View style={index % 2 ? {backgroundColor: '#fff'} : {backgroundColor: '#f1f1f1'}}>
                        {item.component}
                    </View>
                }}
                keyExtractor={item => item.id}
            />
            <Modal animationType="slide" 
                   transparent visible={this.state.isModalVisible}  
                   presentationStyle="overFullScreen" 
                   onDismiss={() => {this.setState({isModalVisible: false})}}> 
                <View style={styles.viewWrapper}> 
                    <View style={styles.modalView}> 
                        <TextInput placeholder="Enter something..." 
                                   value={this.state.maxStartDist} style={styles.textInput}  
                                   onChangeText={(value) => this.setState({maxStartDist: value})} /> 
  
                        {/** This button is responsible to close the modal */} 
                        <Button title="Close" onPress={() => {this.setState({isModalVisible: false})}} /> 
                    </View> 
                </View> 
            </Modal> 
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

    title: {
        fontSize: 32,
    },

    viewWrapper: { 
        flex: 1, 
        alignItems: "center", 
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.2)", 
    }, 

    modalView: { 
        alignItems: "center", 
        justifyContent: "center", 
        position: "absolute", 
        top: "35%", 
        left: "10%",
        right: "10%", 
        elevation: 5, 
        height: 180, 
        width: '80%', 
        backgroundColor: "#fff", 
        borderRadius: 7, 
    },

    textInput: { 
        width: "80%", 
        borderRadius: 5, 
        paddingVertical: 8, 
        paddingHorizontal: 16, 
        borderColor: "rgba(0, 0, 0, 0.2)", 
        borderWidth: 1, 
        marginBottom: 8, 
    }, 
});