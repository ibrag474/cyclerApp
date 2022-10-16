import React from 'react'
import { StyleSheet, Text } from 'react-native'
import getNearbyUserNumber from '../utils/usersInAreaCounter'
import { getUserNumber } from '../api/organizationsApi'
import i18n from '../i18n'

export default class UserCounter extends React.Component {
    constructor() {
        super()
        this.state = { nearbyUsers: 0 }
    }

    componentDidMount() {
        if (this.props.activeOrganization == "0") {
            this.setState({ activeOrganization: this.props.activeOrganization })
            this.loadNearbyUsers()
        } else {
            this.loadOrganizationUsersNumber()
        }
    }

    componentDidUpdate() {
        if (this.state.activeOrganization != this.props.activeOrganization) {
            this.setState({ activeOrganization: this.props.activeOrganization })
            if (this.props.activeOrganization == "0") {
                this.setState({ activeOrganization: this.props.activeOrganization })
                this.loadNearbyUsers()
            } else {
                this.loadOrganizationUsersNumber()
            }
        }
    }

    async loadNearbyUsers() {
        const nearbyUserNumber = await getNearbyUserNumber(this.props.coords)
            .catch(e => { })
        this.setState({ nearbyUsers: nearbyUserNumber })
    }

    loadOrganizationUsersNumber() {
        getUserNumber(this.props.activeOrganization)
            .then(res => {
                this.setState({ nearbyUsers: res.users })
            })
            .catch(e => { })
    }

    render() {
        return (
            <Text style={styles.nearbyUsersText}>
                {i18n.t("nearbyUsersNumber", { nearbyUsers: this.state.nearbyUsers })}
            </Text>
        )
    }
}

const styles = StyleSheet.create({
    nearbyUsersText: {
        position: "absolute",
        top: 10,
        left: 100,
        right: 100,
        fontSize: 18,
        textAlign: "center"
    }
})