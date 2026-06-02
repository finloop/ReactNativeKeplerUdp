module.exports = {
    dependency: {
        platforms: {
            kepler: {
                "autolink": {
                    "ReactNativeKeplerUdp": {
                        "libraryName": "libReactNativeKeplerUdp.so",
                        "linkDynamic": true,
                        "provider": "application",
                        "components": [],
                        "turbomodules": [
                            "ReactNativeKeplerUdp"
                        ]
                    }
                }
            },
        },
    },
};