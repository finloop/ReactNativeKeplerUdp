#include "ReactNativeKeplerUdpSpec.h"

using namespace com::amazon::kepler::turbomodule;

namespace ReactNativeKeplerUdpTurboModule {

ReactNativeKeplerUdpSpec::ReactNativeKeplerUdpSpec() : KeplerTurboModule("ReactNativeKeplerUdp") {}

ReactNativeKeplerUdpSpec::~ReactNativeKeplerUdpSpec() = default;

void ReactNativeKeplerUdpSpec::aggregateMethods(MethodAggregator<KeplerTurboModule>& methodAggregator) const noexcept {
  methodAggregator.addMethod("getConstants", &ReactNativeKeplerUdpSpec::getConstants);
  methodAggregator.addMethod("getMajorVersion", &ReactNativeKeplerUdpSpec::getMajorVersion);
  methodAggregator.addMethod("getMinorVersion", &ReactNativeKeplerUdpSpec::getMinorVersion);
  methodAggregator.addMethod("getPatchVersion", &ReactNativeKeplerUdpSpec::getPatchVersion);
  methodAggregator.addMethod("voidFunc", &ReactNativeKeplerUdpSpec::voidFunc);
  methodAggregator.addMethod("getBool", &ReactNativeKeplerUdpSpec::getBool);
  methodAggregator.addMethod("getNumber", &ReactNativeKeplerUdpSpec::getNumber);
  methodAggregator.addMethod("getString", &ReactNativeKeplerUdpSpec::getString);
  methodAggregator.addMethod("getArray", &ReactNativeKeplerUdpSpec::getArray);
  methodAggregator.addMethod("getArrayBuffer", &ReactNativeKeplerUdpSpec::getArrayBuffer);
  methodAggregator.addMethod("getObject", &ReactNativeKeplerUdpSpec::getObject);
  methodAggregator.addMethod("getValue", &ReactNativeKeplerUdpSpec::getValue);
  methodAggregator.addMethod("getValueWithCallback", &ReactNativeKeplerUdpSpec::getValueWithCallback);
  methodAggregator.addMethod("getValueWithPromise", &ReactNativeKeplerUdpSpec::getValueWithPromise);
}

} // namespace ReactNativeKeplerUdpTurboModule
