#include "UdpSocket.h"

UdpSocket::UdpSocket(bool ipv6) : mIsIPv6(ipv6), mIsMulticast(false), mIsBound(false) {
    mSocketFd = socket(ipv6 ? AF_INET6 : AF_INET, SOCK_DGRAM, 0);
    if (mSocketFd == -1) {
        throwSystemError("Could not create socket");
    }

    int reuse = 1;
    if (setsockopt(mSocketFd, SOL_SOCKET, SO_REUSEADDR, &reuse, sizeof(reuse)) == -1) {
        throwSystemError("Could not set SO_REUSEADDR");
    }
#ifdef SO_REUSEPORT
    if (setsockopt(mSocketFd, SOL_SOCKET, SO_REUSEPORT, &reuse, sizeof(reuse)) == -1) {
    }
#endif
}

UdpSocket::~UdpSocket() {
    close();
}

void UdpSocket::bind(int port, const std::string& address) {
    if (mIsBound) {
        throw std::runtime_error("Socket is already bound");
    }

    struct addrinfo hints, *res;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = mIsIPv6 ? AF_INET6 : AF_INET;
    hints.ai_socktype = SOCK_DGRAM;
    hints.ai_flags = AI_PASSIVE;

    const char* addrStr = address.empty() ? nullptr : address.c_str();
    std::string portStr = std::to_string(port);

    int status = getaddrinfo(addrStr, portStr.c_str(), &hints, &res);
    if (status != 0) {
        throw std::runtime_error(std::string("getaddrinfo failed: ") + gai_strerror(status));
    }

    if (::bind(mSocketFd, res->ai_addr, res->ai_addrlen) == -1) {
        freeaddrinfo(res);
        throwSystemError("Could not bind socket");
    }

    freeaddrinfo(res);
    mIsBound = true;
}

void UdpSocket::send(const std::vector<uint8_t>& data, int port, const std::string& address) {
    struct addrinfo hints, *res;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = mIsIPv6 ? AF_INET6 : AF_INET;
    hints.ai_socktype = SOCK_DGRAM;

    std::string portStr = std::to_string(port);
    int status = getaddrinfo(address.c_str(), portStr.c_str(), &hints, &res);
    if (status != 0) {
        throw std::runtime_error(std::string("getaddrinfo failed: ") + gai_strerror(status));
    }

    ssize_t sent = sendto(mSocketFd, data.data(), data.size(), 0, res->ai_addr, res->ai_addrlen);
    freeaddrinfo(res);

    if (sent == -1) {
        throwSystemError("Could not send data");
    }
}

std::vector<uint8_t> UdpSocket::receive() {
    std::vector<uint8_t> buffer(67000);
    ssize_t received = recvfrom(mSocketFd, buffer.data(), buffer.size(), 0, nullptr, nullptr);
    if (received == -1) {
        throwSystemError("Could not receive data");
    }

    buffer.resize(received);
    return buffer;
}

void UdpSocket::receiveFrom(std::vector<uint8_t>& data, std::string& peerAddress, int& peerPort) {
    std::vector<uint8_t> buffer(67000);
    struct sockaddr_storage addr;
    socklen_t addrLen = sizeof(addr);

    ssize_t received = recvfrom(mSocketFd, buffer.data(), buffer.size(), 0, (struct sockaddr*)&addr, &addrLen);
    if (received == -1) {
        throwSystemError("Could not receive data");
    }

    buffer.resize(received);
    data = std::move(buffer);

    char host[NI_MAXHOST];
    char port[NI_MAXSERV];
    int ret = getnameinfo((struct sockaddr*)&addr, addrLen, host, sizeof(host), port, sizeof(port), NI_NUMERICHOST | NI_NUMERICSERV);
    if (ret == 0) {
        peerAddress = host;
        peerPort = std::stoi(port);
    }
}

void UdpSocket::setBroadcast(bool flag) {
    int broadcast = flag ? 1 : 0;
    if (setsockopt(mSocketFd, SOL_SOCKET, SO_BROADCAST, &broadcast, sizeof(broadcast)) == -1) {
        throwSystemError("Could not set SO_BROADCAST");
    }
}

void UdpSocket::addMembership(const std::string& multicastAddress) {
    if (mIsIPv6) {
        struct ipv6_mreq mreq;
        inet_pton(AF_INET6, multicastAddress.c_str(), &mreq.ipv6mr_multiaddr);
        mreq.ipv6mr_interface = 0;
        if (setsockopt(mSocketFd, IPPROTO_IPV6, IPV6_JOIN_GROUP, &mreq, sizeof(mreq)) == -1) {
            throwSystemError("Could not join IPv6 multicast group");
        }
    } else {
        struct ip_mreq mreq;
        inet_pton(AF_INET, multicastAddress.c_str(), &mreq.imr_multiaddr);
        mreq.imr_interface.s_addr = htonl(INADDR_ANY);
        if (setsockopt(mSocketFd, IPPROTO_IP, IP_ADD_MEMBERSHIP, &mreq, sizeof(mreq)) == -1) {
            throwSystemError("Could not join IPv4 multicast group");
        }
    }
    mIsMulticast = true;
}

void UdpSocket::dropMembership(const std::string& multicastAddress) {
    if (mIsIPv6) {
        struct ipv6_mreq mreq;
        inet_pton(AF_INET6, multicastAddress.c_str(), &mreq.ipv6mr_multiaddr);
        mreq.ipv6mr_interface = 0;
        if (setsockopt(mSocketFd, IPPROTO_IPV6, IPV6_LEAVE_GROUP, &mreq, sizeof(mreq)) == -1) {
            throwSystemError("Could not leave IPv6 multicast group");
        }
    } else {
        struct ip_mreq mreq;
        inet_pton(AF_INET, multicastAddress.c_str(), &mreq.imr_multiaddr);
        mreq.imr_interface.s_addr = htonl(INADDR_ANY);
        if (setsockopt(mSocketFd, IPPROTO_IP, IP_DROP_MEMBERSHIP, &mreq, sizeof(mreq)) == -1) {
            throwSystemError("Could not leave IPv4 multicast group");
        }
    }
    mIsMulticast = false;
}

void UdpSocket::close() {
    if (mSocketFd != -1) {
        ::close(mSocketFd);
        mSocketFd = -1;
        mIsBound = false;
        mIsMulticast = false;
    }
}

void UdpSocket::throwSystemError(const std::string& message) {
    throw std::system_error(errno, std::generic_category(), message);
}