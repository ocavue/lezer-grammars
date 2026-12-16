// A typical program
#include <iostream>
#include <vector>

#define PORT 3306

template <typename T>
class Server {
 public:
  explicit Server(int port) : port_(port) {}

  std::vector<T> run(const std::vector<T>& items) const {
    std::vector<T> out;
    for (const auto& item : items) {
      if (item != T{}) out.push_back(item);
    }
    return out;
  }

 private:
  int port_ = PORT;
};

int main() {
  Server<int> server(PORT);
  auto result = server.run({1, 2, 3});
  std::cout << "count: " << result.size() << '\n';
  return 0;
}
