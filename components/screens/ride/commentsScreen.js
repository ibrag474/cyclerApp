import React from 'react';
import { StyleSheet, View, FlatList, Text, TextInput } from 'react-native';
import Header from '../../headers/smallHeader.js';
import Button from '../../buttons/button';
import SendIcon from '../../../icons/send';
import i18n from "../../../i18n";
import { getComments, postComment } from "../../../api/ridesApi";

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
    return <View style={{
        borderTopLeftRadius: index == 0 ? 20 : 0,
        borderTopRightRadius: index == 0 ? 20 : 0,
        backgroundColor: index == 0 ? '#f1f1f1' : (index % 2 ? '#fff' : '#f1f1f1'),
        marginTop: index == 0 ? -26 : 0
    }}>
        <View style={styles.commentContainer}>
            <Text style={{ fontSize: 12 }}>{item.author}</Text>
            <Text>{item.comment}</Text>
            <Text style={{ fontSize: 12 }}>{getTime(item.post_date)}</Text>
        </View>
    </View>
}

export default class RideScreen extends React.Component {
    constructor(props) {
        super(props)
        this.navigation = this.props.navigation
        this.loadComments = this.loadComments.bind(this)
        this.postComment = this.postComment.bind(this)
        this.state = {
            comments: [],
            refreshing: true,
            newComment: ""
        }
    }

    componentDidMount() {
        if (this.props.route.params.rideId !== undefined)
            this.loadComments()
        else this.setState({ refreshing: false })
    }

    loadComments() {
        this.setState({ refreshing: true })
        getComments(this.props.route.params.rideId)
            .then(res => {
                this.setState({ comments: res, refreshing: false })
            })
            .catch(err => {
                this.setState({ refreshing: false })
                alert(i18n.t("getCommentsErr"))
            })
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
                    alert(i18n.t("discussionNotMember"))
                } else if (err.code == "ridePast")  {
                    alert(i18n.t("discussionRidePast"))
                } else {
                    alert(err.message)
                } 
            })
        }
    }

    render() {
        return <View style={styles.container}>
            <FlatList
                ListHeaderComponent={
                    <Header title={i18n.t("discussion")} navigation={this.navigation} />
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
                    placeholder={i18n.t("addComments")}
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
                        }} fill={"#589F6F"} />
                    }
                    style={{ width: "15%", backgroundColor: "#f1f1f1", borderRadius: 0 }}
                    onPress={() => this.postComment()}
                />
            </View>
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

    addCommentContainer: {
        width: "100%",
        flexDirection: 'row',
    },

    textInput: {
        width: "85%",
        minHeight: 50,
        backgroundColor: "#f1f1f1",
        paddingVertical: 0,
        paddingHorizontal: 20,
    },

    flatList: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20
    },

    commentContainer: {
        padding: 15
    }
});