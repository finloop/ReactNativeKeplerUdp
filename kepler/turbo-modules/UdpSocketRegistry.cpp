#include "UdpSocketRegistry.h"
#include "Base64.h"
#include <stdexcept>
#include <chrono>

UdpSocketRegistry& UdpSocketRegistry::getInstance() {
    static UdpSocketRegistry instance;
    return instance;
}

int UdpSocketRegistry::createSocket(const std::string& type) {
    std::lock_guard<std::mutex> lock(mMutex);
    bool ipv6 = (type == "udp6");
    auto socket = std::make_shared<UdpSocket>(ipv6);
    int id = mNextId++;
    mSockets[id] = socket;
    return id;
}

std::shared_ptr<UdpSocket> UdpSocketRegistry::getSocket(int id) {
    auto it = mSockets.find(id);
    if (it == mSockets.end()) {
        throw std::runtime_error("Socket not found for ID: " + std::to_string(id));
    }
    return it->second;
}

void UdpSocketRegistry::bind(int id, int port, const std::string& address) {
    std::lock_guard<std::mutex> lock(mMutex);
    getSocket(id)->bind(port, address);
}

void UdpSocketRegistry::close(int id) {
    std::lock_guard<std::mutex> lock(mMutex);
    auto it = mSockets.find(id);
    if (it != mSockets.end()) {
        it->second->close();
        mSockets.erase(it);
    }
}

void UdpSocketRegistry::sendBase64(int id, const std::string& base64String, int port, const std::string& address) {
    std::lock_guard<std::mutex> lock(mMutex);
    auto data = Base64::decode(base64String);
    getSocket(id)->send(data, port, address);
}

std::string UdpSocketRegistry::receive(int id) {
    std::shared_ptr<UdpSocket> socket = nullptr;
    {
        std::lock_guard<std::mutex> lock(mMutex);
        socket = getSocket(id);
    }

    auto data = socket->receive();
    return Base64::encode(data);
}

void UdpSocketRegistry::setBroadcast(int id, bool flag) {
    std::lock_guard<std::mutex> lock(mMutex);
    getSocket(id)->setBroadcast(flag);
}

void UdpSocketRegistry::addMembership(int id, const std::string& multicastAddress) {
    std::lock_guard<std::mutex> lock(mMutex);
    getSocket(id)->addMembership(multicastAddress);
}

void UdpSocketRegistry::dropMembership(int id, const std::string& multicastAddress) {
    std::lock_guard<std::mutex> lock(mMutex);
    getSocket(id)->dropMembership(multicastAddress);
}

void UdpSocketRegistry::reset() {
    std::lock_guard<std::mutex> lock(mMutex);
    for (auto& pair : mSockets) {
        pair.second->close();
    }
    mSockets.clear();
    mNextId = 0;
}

bool UdpSocketRegistry::hasSocket(int id) {
    std::lock_guard<std::mutex> lock(mMutex);
    return mSockets.find(id) != mSockets.end();
}

void UdpSocketRegistry::startEventLoop(EventCallback callback) {
    if (mRunning.exchange(true)) {
        return;
    }
    mEventCallback = callback;
    mEventThread = std::thread([this]() {
        respond();
    });
}

void UdpSocketRegistry::stopEventLoop() {
    mRunning.store(false);
    if (mEventThread.joinable()) {
        mEventThread.join();
    }
}

void UdpSocketRegistry::respond() {
    while (mRunning) {
        std::vector<std::pair<int, int>> fds;
        {
            std::lock_guard<std::mutex> lock(mMutex);
            for (const auto& pair : mSockets) {
                int fd = pair.second->getFd();
                if (fd != -1) {
                    fds.push_back({pair.first, fd});
                }
            }
        }

        if (fds.empty()) {
            std::this_thread::sleep_for(std::chrono::milliseconds(50));
            continue;
        }

        std::vector<struct pollfd> pollFds;
        for (const auto& entry : fds) {
            pollFds.push_back({entry.second, POLLIN, 0});
        }

        int ret = poll(pollFds.data(), pollFds.size(), 100);
        if (ret < 0) {
            continue;
        }

        for (size_t i = 0; i < pollFds.size() && mRunning; i++) {
            if (pollFds[i].revents & POLLIN) {
                int socketId = fds[i].first;
                std::shared_ptr<UdpSocket> socket;
                {
                    std::lock_guard<std::mutex> lock(mMutex);
                    auto it = mSockets.find(socketId);
                    if (it == mSockets.end()) continue;
                    socket = it->second;
                }

                std::vector<uint8_t> data;
                std::string peerAddr;
                int peerPort = 0;
                try {
                    socket->receiveFrom(data, peerAddr, peerPort);
                } catch (...) {
                    continue;
                }

                if (!data.empty()) {
                    std::string b64 = Base64::encode(data);
                    mEventCallback(socketId, b64, peerAddr, peerPort);
                }
            }
        }
    }
}