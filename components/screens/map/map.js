import { Appearance as Appr} from 'react-native'

const background = Appr.getColorScheme() === "light" ? "background: #fff" : "background: #1a1a1a"

const html = `<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css"
    integrity="sha512-xodZBNTC5n17Xt2atTPuE1HxjVMSvLVW9ocqUKLsCC5CXdbqCmblAshOMAS6/keqq/sMZMZ19scR4PsZChSR7A=="
    crossorigin=""/>

    <script src="https://unpkg.com/leaflet@1.7.1/dist/leaflet.js"
    integrity="sha512-XQoYMqMTK8LvdxXYG3nZ448hOEQiglfqkJs1NOQV44cWnUrBc8PkAOcXy20w0vlaXaVUearIOBhiXZ5V3ynxwA=="
    crossorigin=""></script>
    <style>
        html, body { margin: 0; ${background}; }
        #mapid { height: 100%; width: 100%; ${background}; }
    </style>
</head>
    <body>
        <div id="mapid"></div>
        <script>
            
        </script>
    </body>
</html>`

export default html