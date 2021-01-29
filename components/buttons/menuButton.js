import React from 'react';
import { StyleSheet, TouchableOpacity, Text } from "react-native";
import Svg, {Path} from 'react-native-svg';

const MenuButton = ({ onPress, title }) => {
    return <TouchableOpacity onPress={onPress} style={styles.appButtonContainer}>
        <Svg style={styles.icon}
        viewBox="0 0 426.66667 426.66667"
        fill="#fff"
        >
            <Path d="m405.332031 192h-170.664062v-170.667969c0-11.773437-9.558594-21.332031-21.335938-21.332031-11.773437
                0-21.332031 9.558594-21.332031 21.332031v170.667969h-170.667969c-11.773437 0-21.332031 9.558594-21.332031 
                21.332031 0 11.777344 9.558594 21.335938 21.332031 21.335938h170.667969v170.664062c0 11.777344 9.558594 21.335938
                21.332031 21.335938 11.777344 0 21.335938-9.558594 21.335938-21.335938v-170.664062h170.664062c11.777344 0
                21.335938-9.558594 21.335938-21.335938 0-11.773437-9.558594-21.332031-21.335938-21.332031zm0 0" />
        </Svg>
        <Text style={styles.appButtonText}>{title}</Text>
    </TouchableOpacity >
}

const styles = StyleSheet.create({
    // ...
    appButtonContainer: {
        width: '20%',
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    appButtonText: {
        fontSize: 14,
        color: "#fff",
        fontWeight: "normal",
        alignSelf: "center",
        textTransform: "uppercase"
    },

    icon: {
        height: 22,
        width: 22,
        alignItems: 'center',
        justifyContent: 'center',
    }
});

export default MenuButton