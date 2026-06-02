#pragma once

#include <string>
#include <vector>
#include <system_error>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <netdb.h>
#include <cstring>
#include <stdexcept>

class UdpSocket {
public:
    UdpSocket(bool ipv6);
    ~UdpSocket();

    void bind(int port, const std::string& address);
    void send(const std::vector<uint8_t>& data, int port, const std::string& address);
    std::vector<uint8_t> receive();
    void receiveFrom(std::vector<uint8_t>& data, std::string& peerAddress, int& peerPort);
    void setBroadcast(bool flag);
    void addMembership(const std::string& multicastAddress);
    void dropMembership(const std::string& multicastAddress);
    void close();

    bool isMulticast() const { return mIsMulticast; }
    bool isBound() const { return mIsBound; }
    int getFd() const { return mSocketFd; }

private:
    int mSocketFd;
    bool mIsIPv6;
    bool mIsMulticast;
    bool mIsBound;

    void throwSystemError(const std::string& message);
};