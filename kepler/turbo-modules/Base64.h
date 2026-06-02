#pragma once

#include <string>
#include <vector>
#include <cstdint>

namespace Base64 {
    std::string encode(const std::vector<uint8_t>& data);
    std::vector<uint8_t> decode(const std::string& input);
}