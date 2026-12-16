# Current state of a warehouse rover.
std_msgs/Header header
string<=32 robot_id

# Navigation mode
uint8 PARKED=0
uint8 DRIVING=1
uint8 CHARGING=2
uint8 mode 0

# Pose and route in the map frame
geometry_msgs/Pose pose
geometry_msgs/Point[<=16] waypoints
float32[3] velocity [0.0, 0.0, 0.0]

# Battery monitor
float32 charge_fraction
float32 low_threshold 0.15
bool plugged_in false

# Operator display
string status "Waiting for route"
string<=48[<=8] warnings
