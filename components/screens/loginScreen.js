import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableNativeFeedback } from 'react-native';
import i18n from "../../i18n";
import * as Facebook from 'expo-facebook';
import * as Google from 'expo-google-app-auth';
import { loginWithFacebook, loginWithGoogle } from '../../api/authApi';
import * as SecureStore from 'expo-secure-store';

export default class LoginScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation;
        this.loginFb = this.loginFb.bind(this);
        this.loginGoogle = this.loginGoogle.bind(this);
        this.state = { user: null }
    }

    async loginGoogle() {
        const config = {
            scopes: ['profile', 'email'],
            androidStandaloneAppClientId: '85425270951-1be7p0c62jaiq6if50itj2h74jgqr6dq.apps.googleusercontent.com',
            androidClientId: '85425270951-b1bp2vu63dkej7346i1l1jj0buoi8brm.apps.googleusercontent.com',
            clientId: '85425270951-1be7p0c62jaiq6if50itj2h74jgqr6dq.apps.googleusercontent.com'
        }
        const {type, idToken} = await Google.logInAsync(config);
        if (type === 'success') {
            loginWithGoogle(idToken)
            .then(res => {
                SecureStore.setItemAsync("loginToken", res.token)
                alert('Logged in');
            })
            .catch(err => {
                console.log(err)
            })
        } else {
            alert('Login failed.')
        }
    }

    async loginFb() {
        try {
            await Facebook.initializeAsync({
                appId: "3337751372997808"
            });
            const {
                type,
                token,
                expirationDate,
                permissions,
                declinedPermissions,
            } = await Facebook.logInWithReadPermissionsAsync({
                permissions: ['public_profile', 'email'],
            });
            if (type === 'success') {
                // Get the user's name using Facebook's Graph API
                //const response = await (await fetch(`https://graph.facebook.com/me?access_token=${token}`)).json();
                loginWithFacebook(token)
                    .then(res => {
                        SecureStore.setItemAsync("loginToken", res.token)
                    })
                    .catch(err => {
                        console.log(err)
                    })
                alert('Logged in!');
            } else {
                // type === 'cancel'
                Alert('canceled');
            }
        } catch (err) {
            console.log(err)
            alert(`Facebook Login Error: ${err.message}`);
        }
    }

    render() {
        let optionsList = [
            {
                id: '1', component: <TouchableNativeFeedback
                    onPress={() => { this.loginFb() }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{i18n.t("loginFB").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '2', component: <TouchableNativeFeedback
                    onPress={() => { this.loginGoogle() }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{i18n.t("loginGOO").toUpperCase()}</Text>
                    </View>
                </TouchableNativeFeedback>
            },
            {
                id: '3', component: <TouchableNativeFeedback
                    onPress={() => { this.setState({ isModalVisible: true }) }}
                >
                    <View style={styles.button}>
                        <Text style={styles.buttonTitle}>{ }</Text>
                    </View>
                </TouchableNativeFeedback>
            }
        ]
        return (
            <View style={styles.container}>
                <FlatList
                    ListHeaderComponent={
                        <View style={styles.header}>
                            <View style={styles.radiusMaker}></View>
                        </View>
                    }
                    style={styles.flatList}
                    data={optionsList}
                    renderItem={({ item }) => {
                        return <View style={styles.listElement}>
                            {item.component}
                        </View>
                    }}
                    keyExtractor={item => item.id}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        height: '100%',
        width: '100%'
    },

    header: {
        width: '100%',
        height: 400,
        backgroundColor: '#589F6F'
    },

    radiusMaker: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 21,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },

    button: {
        flexDirection: 'row',
        width: '80%',
        height: 50,
        borderRadius: 25,
        backgroundColor: '#589F6F',
        marginTop: 10,
        marginBottom: 10,
    },

    buttonTitle: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 13,
        width: '100%'
    },

    listElement: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center'
    }
});