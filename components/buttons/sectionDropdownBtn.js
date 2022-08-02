import ArrowDown from '../../icons/arrowDown'
import { View, Text, TouchableWithoutFeedback, Appearance as Appr } from "react-native"

const sectionDropdownBtn = ({ title, onClick, arrowDirection }) => (
    <TouchableWithoutFeedback onPress={() => { onClick() }}>
        <View style={{
            flexDirection: "row",
            width: "100%",
            marginHorizontal: 10,
            marginVertical: 10
        }}>
            <Text style={{ 
                fontSize: 20,
                color: Appr.getColorScheme() === "light" ? "#000" : "#FFF",
            }}>{title}</Text>
            <ArrowDown
                fill={Appr.getColorScheme() === "light" ? "#000" : "#FFF"}
                style={{
                    marginLeft: 10,
                    height: 25,
                    width: 25,
                    transform: [{
                        rotate: arrowDirection ? "180deg" : "0deg"
                    }]
                }} />
        </View>
    </TouchableWithoutFeedback>
)

export default sectionDropdownBtn