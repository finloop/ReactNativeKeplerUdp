#pragma once

#include <map>
#include <memory>
#include <string>
#include <mutex>
#include <thread>
#include <atomic>
#include <functional>
#include <poll.h>
#include <vector>
#include "UdpSocket.h"

class UdpSocketRegistry {
public:
    using EventCallback = std::function<void(int id, const std::string& data, const std::string& address, int port)>;

    static UdpSocketRegistry& getInstance();

    int createSocket(const std::string& type);
    void bind(int id, int port, const std::string& address);
    void close(int id);
    void sendBase64(int id, const std::string& base64String, int port, const std::string& address);
    std::string receive(int id);
    void setBroadcast(int id, bool flag);
    void addMembership(int id, const std::string& multicastAddress);
    void dropMembership(int id, const std::string& multicastAddress);
    void reset();

    bool hasSocket(int id);

    void startEventLoop(EventCallback callback);
    void stopEventLoop();

private:
    UdpSocketRegistry() = default;
    ~UdpSocketRegistry() = default;
    UdpSocketRegistry(const UdpSocketRegistry&) = delete;
    UdpSocketRegistry& operator=(const UdpSocketRegistry&) = delete;

    std::shared_ptr<UdpSocket> getSocket(int id);

    std::map<int, std::shared_ptr<UdpSocket>> mSockets;
    int mNextId = 0;
    std::mutex mMutex;

    std::atomic<bool> mRunning{false};
    std::thread mEventThread;
    EventCallback mEventCallback;

    void respond();
};