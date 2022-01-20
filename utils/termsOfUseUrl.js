export default function getTermsOfUseUrl() {
    if (Platform.OS === "android") {
        return "https://cyqler.com/terms-of-use-google.html"
    } else if (Platform.OS === "ios") {
        return "https://cyqler.com/terms-of-use-apple.html"
    } else {
        return null
    }
}