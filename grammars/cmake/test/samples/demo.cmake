cmake_minimum_required(VERSION 3.20)
project(demo VERSION 1.2.0 LANGUAGES C CXX)

#[[
  Build options for the demo library.
]]
option(DEMO_BUILD_TESTS "Build the unit tests" ON)
set(DEMO_SOURCES
  src/main.cpp
  src/util.cpp # helpers
)

find_package(Threads REQUIRED)
find_package(fmt 10 CONFIG QUIET)

add_library(demo STATIC ${DEMO_SOURCES})
target_include_directories(demo PUBLIC
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:include>
)
target_compile_options(demo PRIVATE
  $<$<CXX_COMPILER_ID:GNU,Clang>:-Wall -Wextra>
)

if(fmt_FOUND AND NOT DEMO_NO_FMT)
  target_link_libraries(demo PRIVATE fmt::fmt Threads::Threads)
elseif(DEFINED ENV{FMT_ROOT})
  message(STATUS "Using fmt from $ENV{FMT_ROOT}")
else()
  message(WARNING "fmt not found, building without it")
endif()

function(demo_add_test name)
  add_executable(${name} tests/${name}.cpp)
  target_link_libraries(${name} PRIVATE demo)
  add_test(NAME ${name} COMMAND ${name})
endfunction()

if(DEMO_BUILD_TESTS)
  enable_testing()
  foreach(test IN ITEMS parse format)
    demo_add_test(test_${test})
  endforeach()
endif()
