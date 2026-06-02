#pragma once

#include <Kepler/turbomodule/ArrayBuffer.h>
#include <Kepler/turbomodule/Callback.h>
#include <Kepler/turbomodule/Error.h>
#include <Kepler/turbomodule/HostCallback.h>
#include <Kepler/turbomodule/JSValue.h>
#include <Kepler/turbomodule/KeplerTurboModule.h>
#include <Kepler/turbomodule/NativeObject.h>
#include <Kepler/turbomodule/Promise.h>
#include <Kepler/turbomodule/TMLog.h>

#include <string>
#include <vector>

namespace ReactNativeKeplerUdpTurboModule {

class ReactNativeKeplerUdpSpec : public com::amazon::kepler::turbomodule::KeplerTurboModule {
protected:
  ReactNativeKeplerUdpSpec();
  virtual ~ReactNativeKeplerUdpSpec() = 0;

public:
  void aggregateMethods(com::amazon::kepler::turbomodule::MethodAggregator<KeplerTurboModule>& methodAggregator) const noexcept override;

  virtual com::amazon::kepler::turbomodule::JSObject getConstants() = 0;
  virtual double getMajorVersion() = 0;
  virtual double getMinorVersion() = 0;
  virtual double getPatchVersion() = 0;
  virtual void voidFunc() = 0;
  virtual bool getBool(bool arg) = 0;
  virtual double getNumber(double arg) = 0;
  virtual std::string getString(std::string arg) = 0;
  virtual com::amazon::kepler::turbomodule::JSArray getArray(com::amazon::kepler::turbomodule::JSArray arg) = 0;
  virtual com::amazon::kepler::turbomodule::ArrayBuffer getArrayBuffer(com::amazon::kepler::turbomodule::ArrayBuffer arg) = 0;
  virtual com::amazon::kepler::turbomodule::JSObject getObject(com::amazon::kepler::turbomodule::JSObject arg) = 0;
  virtual com::amazon::kepler::turbomodule::JSObject getValue(double x, std::string y, com::amazon::kepler::turbomodule::JSObject z) = 0;
  virtual void getValueWithCallback(com::amazon::kepler::turbomodule::Callback callback) = 0;
  virtual com::amazon::kepler::turbomodule::Promise getValueWithPromise(bool error) = 0;
};

} // namespace ReactNativeKeplerUdpTurboModule
