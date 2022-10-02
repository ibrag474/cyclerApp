import React from 'react';
import {
    StyleSheet, View, FlatList, Text, TextInput, KeyboardAvoidingView,
    Appearance as Appr
} from 'react-native';
import Header from '../../headers/smallHeader.js';
import Button from '../../buttons/button';
import SendIcon from '../../../icons/send';
import i18n from "../../../i18n";
import ToggleSwitch from '../../switch';
import {
    getMuteDisqusStatus,
    getComments,
    changeMuteDisqusStatus,
    postComment
} from "../../../api/ridesApi";
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

const NEW_RIDE_COMMENT = "newRideComment"

const getTime = (date) => {
    const dateObj = new Date(date)
    const [month, day, year] = [dateObj.getMonth() + 1, dateObj.getDate(), dateObj.getFullYear()];
    const [hour, minutes] = [dateObj.getHours(), dateObj.getMinutes()];
    let dateString = ''
    dateString += year
    dateString += '-'
    dateString += month < 10 ? '0' + month : month
    dateString += '-'
    dateString += day < 10 ? '0' + day : day
    dateString += ' ' + hour + ':'
    dateString += minutes < 10 ? '0' + minutes : minutes
    return dateString
}

const renderItem = (item, index) => {
    return <View style={
        index == 0 ? styles.unequalOptionBackground :
            (index % 2 ? styles.equalOptionBackground : styles.unequalOptionBackground)
    }>
        <View style={styles.commentContainer}>
            <Text style={styles.commentText}>{`${item.author} ${getTime(item.post_date)}`}</Text>
            <Text style={styles.commentText}>{item.comment}</Text>
        </View>
    </View>
}

export default class CommentsScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.loadComments = this.loadComments.bind(this)
        this.postComment = this.postComment.bind(this)
        this.handleMuteDisqusToggle = this.handleMuteDisqusToggle.bind(this)
        this.subscription = null
        this.state = {
            comments: [],
            refreshing: true,
            newComment: "",
            mute: false
        }
    }

    componentDidMount() {
        if (this.props.route.params.rideId !== undefined) {
            getMuteDisqusStatus(this.props.route.params.rideId)
                .then(res => {
                    this.setState({ mute: res.mute_disqus })
                })
                .catch(err => {
                    if (err.code == "notMember") {
                        this.setState({ mute: !this.state.mute })
                        this.setState({ refreshing: false })
                    }
                })
            this.loadComments()
            this.subscription = Notifications.addNotificationReceivedListener(notification => {
                if (notification.request.content.data.type === NEW_RIDE_COMMENT) {
                    if (notification.request.content.data.rideId === this.props.route.params.rideId) {
                        this.loadComments()
                    }
                }
            });
        } else {
            this.setState({ refreshing: false })
        }
    }

    componentWillUnmount() {
        this.subscription.remove()
    }

    loadComments() {
        this.setState({ refreshing: true })
        getComments(this.props.route.params.rideId)
            .then(res => {
                this.setState({ comments: res, refreshing: false })
                this.flatList.scrollToEnd()
            })
            .catch(err => {
                this.setState({ refreshing: false })
                Alert.alert(i18n.t("error"), i18n.t("getCommentsErr"))
            })
    }

    handleMuteDisqusToggle() {
        if (this.props.route.params.rideId !== undefined) {
            this.setState({ mute: !this.state.mute })
            changeMuteDisqusStatus(this.props.route.params.rideId)
                .catch(err => {
                    console.log(err)
                    this.setState({ mute: !this.state.mute })
                })
        }
    }

    postComment() {
        if (this.state.newComment.length > 0
            && this.props.route.params.rideId !== undefined) {
            postComment({
                rideId: this.props.route.params.rideId,
                comment: this.state.newComment
            })
                .then(res => {
                    this.setState({ newComment: "" })
                    this.loadComments()
                })
                .catch(err => {
                    if (err.code == "notMember") {
                        Alert.alert(i18n.t("info"), i18n.t("discussionNotMember"))
                    } else if (err.code == "ridePast") {
                        Alert.alert(i18n.t("info"), i18n.t("discussionRidePast"))
                    } else {
                        Alert.alert(i18n.t("error"), err.message)
                    }
                })
        }
    }

    render() {
        return <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.container}>
            <FlatList
                ref={ref => this.flatList = ref}
                onContentSizeChange={() => this.flatList.scrollToEnd()}
                ListHeaderComponent={
                    <View>
                        <Header title={i18n.t("discussion")} navigation={this.navigation} />
                        <View style={{
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#1A1A1A",
                        }}>
                            <ToggleSwitch isEnabled={this.state.mute}
                                changeState={this.handleMuteDisqusToggle}
                                title={`${i18n.t("mute")}`} />
                        </View>
                    </View>
                }
                style={styles.flatList}
                data={this.state.comments}
                onRefresh={() => this.loadComments()}
                refreshing={this.state.refreshing}
                renderItem={({ item, index }) => renderItem(item, index)}
                keyExtractor={(item, index) => index}
            />
            <View style={styles.addCommentContainer}>
                <TextInput
                    style={styles.textInput}
                    onChangeText={(text) => { this.setState({ newComment: text }) }}
                    placeholder={i18n.t("writeMsg")}
                    placeholderTextColor={Appr.getColorScheme() === "light" ? "#000" : "#c4c4c4"}
                    multiline={true}
                    value={this.state.newComment}
                />
                <Button
                    title={
                        <SendIcon style={{
                            height: 30,
                            width: 30,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
                        }} fill={"#589F6F"} />
                    }
                    style={{
                        width: "15%",
                        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
                        marginTop: Device.manufacturer === "Apple" && Device.deviceYearClass >= 2017 ? 10 : 7,
                        elevation: 0
                    }}
                    onPress={() => this.postComment()}
                />
            </View>
        </KeyboardAvoidingView>
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    addCommentContainer: {
        width: "100%",
        flexDirection: 'row',
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
    },

    textInput: {
        width: "85%",
        minHeight: Device.manufacturer === "Apple" && Device.deviceYearClass >= 2017 ? 80 : 50,
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#2A2A2A",
        paddingTop: Device.manufacturer === "Apple" && Device.deviceYearClass >= 2017 ? 10 : 0,
        paddingHorizontal: 20,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#1a1a1a",
    },

    commentContainer: {
        padding: 15,
    },

    commentText: {
        fontSize: 12,
        color: Appr.getColorScheme() === "light" ? "#000" : "#fff"
    },

    unequalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#fff" : "#2A2A2A",
    },

    equalOptionBackground: {
        backgroundColor: Appr.getColorScheme() === "light" ? "#f1f1f1" : "#1a1a1a",
    },
});