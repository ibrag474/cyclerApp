import React from 'react';
import {
    StyleSheet, View, FlatList, Appearance as Appr, TouchableNativeFeedback, Text,
    Alert
} from 'react-native';
import Header from '../headers/smallHeader.js';
import i18n from "../../i18n";
import GoogleFit, { Scopes } from 'react-native-google-fit'

const renderItem = (item, index, navigation) => {
    return <View style={[styles.shadowedContainer, styles.authorView]}>
        <TouchableNativeFeedback
            onPress={() => {
                navigation.navigate("Account", { userid: item.id })
            }}
            background={TouchableNativeFeedback.Ripple('#707070', true)}
        >
            <View
                style={styles.authorViewLeft}>
                <Text style={{
                    textDecorationLine: "underline",
                    fontSize: 18
                }}>
                    {`${item.name} ${item.surname}`}
                </Text>
            </View>
        </TouchableNativeFeedback>
    </View>
}

export default class GoogleFitScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.state = {
            ride_participants: [],
            permissions: []
        }
    }

    async componentDidMount() {
        await GoogleFit.checkIsAuthorized()
        if (!GoogleFit.isAuthorized) {
            console.log("unauthorized")
            const options = {
                scopes: [
                  Scopes.FITNESS_ACTIVITY_READ
                ],
              }
              GoogleFit.authorize(options)
                .then(authResult => {
                  if (authResult.success) {
                    console.log("AUTH_SUCCESS")
                  } else {
                    console.log(authResult)
                    console.log("AUTH_DENIED", authResult.message)
                  }
                })
                .catch(() => {
                    console.log("AUTH_ERROR")
                })
        } else {
            console.log("authorized")
        }
    }

    render() {
        return <View style={styles.container}>
            <Header title={"Google fit"} navigation={this.navigation} options={[]} />
            <View>
                <Text>Google fit test screen</Text>
            </View>
        </View>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: "center",
    },

    flatList: {
        width: "100%",
        height: "100%"
    },

    shadowedContainer: {
        alignItems: "center",
        padding: 10,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 1
        },
        shadowRadius: 8,
        shadowOpacity: 0.3,
        backgroundColor: "#fff",
        borderRadius: 15,
        marginHorizontal: 20,
        marginVertical: 5,
        elevation: 3
    },

    authorView: {
        flexDirection: "row",
        height: 50,
    },

    authorViewLeft: {
        flexDirection: "row",
        position: "absolute",
        left: 30
    },

    authorViewRight: {
        flexDirection: "row",
        position: "absolute",
        right: 30
    }
});