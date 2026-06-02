#include "generated/ReactNativeKeplerUdpSpec.h"

namespace ReactNativeKeplerUdpTurboModule {

  class ReactNativeKeplerUdp : public ReactNativeKeplerUdpSpec {
    public:
      ReactNativeKeplerUdp();
      ~ReactNativeKeplerUdp() noexcept;

    com::amazon::kepler::turbomodule::JSObject getConstants() override;
    double getMajorVersion() override;
    double getMinorVersion() override;
    double getPatchVersion() override;
    void voidFunc() override;
    bool getBool(bool arg) override;
    double getNumber(double arg) override;
    std::string getString(std::string arg) override;
    com::amazon::kepler::turbomodule::JSArray getArray(com::amazon::kepler::turbomodule::JSArray arg) override;
    com::amazon::kepler::turbomodule::ArrayBuffer getArrayBuffer(com::amazon::kepler::turbomodule::ArrayBuffer arg) override;
    com::amazon::kepler::turbomodule::JSObject getObject(com::amazon::kepler::turbomodule::JSObject arg) override;
    com::amazon::kepler::turbomodule::JSObject getValue(double x, std::string y, com::amazon::kepler::turbomodule::JSObject z) override;
    void getValueWithCallback(com::amazon::kepler::turbomodule::Callback callback) override;
    com::amazon::kepler::turbomodule::Promise getValueWithPromise(bool error) override;
  };

} // namespace ReactNativeKeplerUdpTurboModule
