import React from 'react';
import { StyleSheet, View, FlatList, Text, TouchableNativeFeedback, ImageBackground } from 'react-native';
import BackBtn from '../buttons/backButton'
import i18n from "../../i18n";

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default class NewRideScreen extends React.Component {
    constructor(props) {
        super(props)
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
        }
    }

    componentDidMount() {
        console.log(this.props.route.params)
    }

    render() {
        let list = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isAvgSpdModalVisible: true }) }}
                    background={TouchableNativeFeedback.Ripple('#707070', true)}
                >
                    <View
                        style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                        <Text style={styles.optionTitle}>{i18n.t("previewMap")}</Text>
                        <Text style={styles.optionValue}></Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '2', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("avgSpeed")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.avgSpd} km/h`}</Text>
                </View>
            },
            {
                id: '3', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("distance")}</Text>
                    <Text style={styles.optionValue}>{`${this.state.distance} km/h`}</Text>
                </View>
            },
            {
                id: '4', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("duration")}</Text>
                    <Text style={styles.optionValue}>{`${(this.state.duration / 60).toFixed(1)} h`}</Text>
                </View>
            },
            {
                id: '5', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("groupType")}</Text>
                    <Text style={styles.optionValue}>{this.state.groupType}</Text>
                </View>
            },
            {
                id: '6', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("prefBikeType")}</Text>
                    <Text style={styles.optionValue}>{this.state.bikeType}</Text>
                </View>
            },
            {
                id: '7', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("date")}</Text>
                    <Text style={styles.optionValue}>{ }</Text>
                </View>
            },
            {
                id: '8', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("time")}</Text>
                    <Text style={styles.optionValue}>{ }</Text>
                </View>
            },
            {
                id: '9', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("rideName")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '10', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>'bzd'</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '11', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("startPoint")}</Text>
                    <Text style={styles.optionValue}>{'dist'}</Text>
                </View>
            },
            {
                id: '12', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{i18n.t("comments")}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '13', component: <View
                    style={{ flexDirection: 'row', width: '100%' }}>
                    <Text style={styles.optionTitle}>{'ieifj iejfijwsei s skdsf ssdf sdfwefe fs\
                    dsfds sddsf sfs'}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
            {
                id: '14', component: <View
                    style={{ flexDirection: 'row', width: '100%', height: 50 }}>
                    <Text style={styles.optionTitle}>{'participants'}</Text>
                    <Text style={styles.optionValue}></Text>
                </View>
            },
        ]
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={<View style={styles.headerContainer}>
                    <BackBtn onPress={() => {
                        this.navigation.goBack()
                    }} />
                    <ImageBackground source={require('../../icons/mapas.png') }
                        style={{ flex: 1, resizeMode: 'cover', justifyContent: 'center' }}/>
                    <Text style={styles.title}>{i18n.t("joinRide")}</Text>
                    <View style={styles.radiusMaker}></View>
                </View>
                }
                style={styles.flatList}
                data={list}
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

    headerContainer: {
        backgroundColor: '#589F6F',
        height: 265,
        width: '100%',
        flexDirection: 'row',
        marginBottom: -26,
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    title: {
        position: 'absolute',
        top: 168,
        left: 0,
        right: 0,
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 34,
        textAlign: 'center',
        textShadowColor: '#000',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 10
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