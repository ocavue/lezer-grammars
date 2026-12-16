// A tiny thread-safe cache
#include <map>
#include <mutex>
#include <optional>
#include <string>

#define CACHE_LIMIT 128

namespace demo {

template <typename Key, typename Value>
class Cache {
public:
  explicit Cache(std::size_t limit = CACHE_LIMIT) : limit_(limit) {}

  std::optional<Value> get(const Key& key) const {
    std::lock_guard<std::mutex> lock(mutex_);
    auto it = entries_.find(key);
    if (it == entries_.end()) {
      return std::nullopt;
    }
    return it->second;
  }

  void put(Key key, Value value) {
    std::lock_guard<std::mutex> lock(mutex_);
    if (entries_.size() >= limit_) {
      entries_.erase(entries_.begin());
    }
    entries_[std::move(key)] = std::move(value);
  }

private:
  std::size_t limit_;
  mutable std::mutex mutex_;
  std::map<Key, Value> entries_;
};

}  // namespace demo

int main() {
  demo::Cache<std::string, int> cache;
  cache.put("answer", 42);
  return cache.get("answer").value_or(0) == 42 ? 0 : 1;
}
