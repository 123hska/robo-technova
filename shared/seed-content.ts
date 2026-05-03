export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  readTime: string;
  difficulty: Difficulty;
  order: number;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  difficulty: Difficulty;
  lessonCount: number;
}

export interface Section {
  id: string;
  name: string;
  title: string;
  description: string;
  units: Unit[];
  color: string;
  icon: string;
}

export const seedSections: Section[] = [
  {
    id: 'software',
    name: 'Software',
    title: 'Software Development',
    description: 'Master the programming skills needed to bring robots to life',
    color: 'blue',
    icon: 'code',
    units: [
      {
        id: 'python-intro',
        title: 'Introduction to Python',
        description: 'Learn the fundamentals of Python programming for robotics applications',
        difficulty: 'Beginner',
        lessonCount: 8,
        lessons: [
          {
            id: 'variables-datatypes',
            title: 'Variables and Data Types',
            description: 'Learn how to store and manipulate data in Python',
            readTime: '5 min read',
            difficulty: 'Beginner',
            order: 1,
            content: `# Variables and Data Types

## What are Variables?

Variables are containers for storing data values. In Python, you don't need to declare variables before using them. Simply assign a value to a name, and Python will create the variable for you.

## Python Data Types

Python has several built-in data types that are commonly used in robotics programming:

### Strings
Text data enclosed in quotes. Used for robot names, commands, and messages.

### Integers
Whole numbers used for counting, indexing, and mathematical operations.

### Floats
Decimal numbers used for precise measurements like distances and speeds.

### Booleans
True/False values used for robot states and decision making.

## Examples

\`\`\`python
# String variable
robot_name = "RobotBot"

# Integer variable  
wheel_count = 4

# Float variable
max_speed = 2.5

# Boolean variable
is_moving = True

# Using variables
print(f"Robot {robot_name} has {wheel_count} wheels")
print(f"Maximum speed: {max_speed} m/s")
print(f"Currently moving: {is_moving}")
\`\`\`

## Practice Exercise

Try creating variables for your own robot:
1. Give your robot a name
2. Set how many sensors it has
3. Define its battery level (as a percentage)
4. Set whether it's currently active

Understanding variables and data types is the foundation of all programming in robotics!`
          },
          {
            id: 'control-structures',
            title: 'Control Structures',
            description: 'Learn how to make decisions and repeat actions in your code',
            readTime: '7 min read',
            difficulty: 'Beginner',
            order: 2,
            content: `# Control Structures

## Making Decisions with If Statements

Robots need to make decisions based on their environment. In Python, we use if statements to control what happens when certain conditions are met.

## Loops for Repetitive Tasks

Robots often need to repeat actions. Python provides for loops and while loops to handle repetitive tasks efficiently.

## Examples

\`\`\`python
# If statement for robot decision making
battery_level = 25

if battery_level < 30:
    print("Battery low - returning to charging station")
elif battery_level < 60:
    print("Battery moderate - continue mission")
else:
    print("Battery good - full speed ahead!")

# For loop for sensor readings
sensor_readings = [1.2, 2.5, 0.8, 3.1, 1.9]

for reading in sensor_readings:
    if reading > 2.0:
        print(f"Obstacle detected at {reading} meters")
    else:
        print("Path clear")

# While loop for continuous monitoring
is_running = True
steps = 0

while is_running and steps < 100:
    print(f"Step {steps}: Moving forward")
    steps += 1
    
    # Stop if we've reached our destination
    if steps >= 50:
        is_running = False
        print("Destination reached!")
\`\`\`

Control structures are essential for creating intelligent robot behavior!`
          }
        ]
      },
      {
        id: 'ros-basics',
        title: 'Robot Operating System (ROS)',
        description: 'Introduction to ROS framework for robotics development',
        difficulty: 'Intermediate',
        lessonCount: 12,
        lessons: [
          {
            id: 'ros-introduction',
            title: 'What is ROS?',
            description: 'Understanding the Robot Operating System framework',
            readTime: '8 min read',
            difficulty: 'Intermediate',
            order: 1,
            content: `# Robot Operating System (ROS)

## What is ROS?

ROS (Robot Operating System) is not actually an operating system, but rather a framework and set of tools for building robot applications. It provides a structured communications layer above the host operating systems of a heterogeneous compute cluster.

## Why Use ROS?

ROS provides several key benefits for robotics development:

- **Modularity**: Break complex robot systems into smaller, manageable pieces
- **Reusability**: Use existing packages and share your own with the community
- **Communication**: Easy message passing between different parts of your robot
- **Tools**: Powerful debugging and visualization tools

## Key Concepts

### Nodes
Independent processes that perform specific tasks. Each sensor, actuator, or algorithm typically runs in its own node.

### Topics
Named channels where nodes can publish and subscribe to messages. Think of them as bulletin boards where robots post and read information.

### Messages
Data structures that flow between nodes via topics. These can be simple (like numbers) or complex (like sensor data).

### Services
Request-response communication between nodes. Useful when you need a direct answer to a question.

## Getting Started

To start using ROS, you'll typically:
1. Install ROS on your system
2. Create a workspace for your projects
3. Write nodes that communicate via topics
4. Launch your robot system

ROS makes it easier to build complex robots by providing a proven architecture and extensive libraries!`
          }
        ]
      },
      {
        id: 'ai-ml',
        title: 'AI & Machine Learning',
        description: 'Apply artificial intelligence and machine learning to robotics',
        difficulty: 'Advanced',
        lessonCount: 15,
        lessons: [
          {
            id: 'ml-intro',
            title: 'Introduction to Machine Learning',
            description: 'Basic concepts of machine learning for robotics',
            readTime: '10 min read',
            difficulty: 'Advanced',
            order: 1,
            content: `# Machine Learning for Robotics

## What is Machine Learning?

Machine Learning (ML) is a subset of artificial intelligence that enables robots to learn and improve their performance on tasks through experience, without being explicitly programmed for every scenario.

## Types of Learning

### Supervised Learning
Learning from labeled examples. Like teaching a robot to recognize objects by showing it many pictures labeled "cat," "dog," etc.

### Unsupervised Learning
Finding patterns in data without labels. A robot might discover that certain sensor readings always occur together.

### Reinforcement Learning
Learning through trial and error with rewards and penalties. Perfect for robots learning to navigate or manipulate objects.

## Applications in Robotics

- **Computer Vision**: Recognizing objects, people, and obstacles
- **Navigation**: Learning optimal paths through environments
- **Manipulation**: Grasping and handling objects
- **Natural Language**: Understanding and responding to human speech

## Simple Example

\`\`\`python
import numpy as np
from sklearn.linear_model import LinearRegression

# Training data: robot speed vs. battery consumption
speeds = np.array([[1], [2], [3], [4], [5]])
battery_usage = np.array([10, 20, 35, 55, 80])

# Create and train the model
model = LinearRegression()
model.fit(speeds, battery_usage)

# Predict battery usage for a new speed
new_speed = [[3.5]]
predicted_usage = model.predict(new_speed)
print(f"Predicted battery usage at speed 3.5: {predicted_usage[0]:.1f}%")
\`\`\`

Machine learning allows robots to become smarter and more adaptive over time!`
          }
        ]
      }
    ]
  },
  {
    id: 'hardware',
    name: 'Hardware',
    title: 'Hardware Engineering',
    description: 'Understand the physical components that make robots move and interact',
    color: 'yellow',
    icon: 'wrench',
    units: [
      {
        id: 'electronics-basics',
        title: 'Electronics Fundamentals',
        description: 'Learn the basic principles of electronics for robotics',
        difficulty: 'Beginner',
        lessonCount: 10,
        lessons: [
          {
            id: 'circuits-intro',
            title: 'Introduction to Circuits',
            description: 'Understanding electrical circuits and basic components',
            readTime: '6 min read',
            difficulty: 'Beginner',
            order: 1,
            content: `# Introduction to Circuits

## What is a Circuit?

An electrical circuit is a closed path through which electric current can flow. In robotics, circuits control everything from LED lights to powerful motors that move robot arms.

## Basic Components

### Resistors
Control the flow of electric current. Like speed bumps for electricity, they limit how fast current can flow.

### Capacitors
Store electrical energy temporarily. Think of them as tiny batteries that can charge and discharge quickly.

### LEDs (Light Emitting Diodes)
Convert electricity into light. Perfect for status indicators on your robot.

### Switches
Control whether current can flow through a circuit. Your robot's on/off button is a switch!

## Circuit Fundamentals

### Voltage (V)
The electrical pressure that pushes current through a circuit. Measured in volts.

### Current (I)  
The flow of electrical charge. Measured in amperes (amps).

### Resistance (R)
Opposition to current flow. Measured in ohms (Ω).

### Ohm's Law
The fundamental relationship: V = I × R

## Simple Circuit Example

Imagine connecting an LED to a battery:
- Battery provides voltage (electrical pressure)
- Current flows through the circuit
- Resistor limits current to protect the LED
- LED converts electrical energy to light

## Safety First!

- Always disconnect power when building circuits
- Check connections before applying power
- Use appropriate resistors to limit current
- Be careful with batteries - they can get hot!

Understanding circuits is essential for building robots that can sense, think, and act!`
          }
        ]
      },
      {
        id: 'motors-actuators',
        title: 'Motors & Actuators',
        description: 'Learn about the components that make robots move',
        difficulty: 'Intermediate',
        lessonCount: 8,
        lessons: [
          {
            id: 'motor-types',
            title: 'Types of Motors',
            description: 'Understanding different motor types and their applications',
            readTime: '8 min read',
            difficulty: 'Intermediate',
            order: 1,
            content: `# Types of Motors

## Introduction to Motors

Motors are the muscles of robots. They convert electrical energy into mechanical motion, allowing robots to move, rotate, and manipulate objects in their environment.

## DC Motors

### Brushed DC Motors
- Simple and inexpensive
- Easy to control speed by varying voltage
- Good for basic robot movement
- Limited lifespan due to brush wear

### Brushless DC Motors
- More efficient and longer lasting
- Require electronic speed controllers
- Used in drones and high-performance robots
- More complex but more reliable

## Servo Motors

Servo motors provide precise position control:
- Built-in feedback system
- Accurate positioning (usually 0-180 degrees)
- Perfect for robot arms and steering
- Easy to control with PWM signals

## Stepper Motors

Step-by-step rotation:
- Move in discrete steps
- Very precise positioning
- No feedback system needed
- Great for 3D printers and CNC machines

## Choosing the Right Motor

Consider these factors:
- **Torque**: How much force the motor can apply
- **Speed**: How fast the motor rotates
- **Precision**: How accurately you can control position
- **Power consumption**: How much electricity it uses
- **Cost**: Budget considerations

## Control Examples

\`\`\`python
# Controlling a servo motor with Raspberry Pi
import RPi.GPIO as GPIO
import time

# Setup
servo_pin = 18
GPIO.setmode(GPIO.BCM)
GPIO.setup(servo_pin, GPIO.OUT)

# Create PWM instance
pwm = GPIO.PWM(servo_pin, 50)  # 50Hz frequency
pwm.start(0)

# Move servo to different positions
def set_angle(angle):
    duty = angle / 18 + 2
    GPIO.output(servo_pin, True)
    pwm.ChangeDutyCycle(duty)
    time.sleep(1)
    GPIO.output(servo_pin, False)
    pwm.ChangeDutyCycle(0)

# Test different angles
set_angle(0)    # 0 degrees
set_angle(90)   # 90 degrees  
set_angle(180)  # 180 degrees

pwm.stop()
GPIO.cleanup()
\`\`\`

Understanding motors is crucial for bringing your robot designs to life!`
          }
        ]
      }
    ]
  },
  {
    id: 'business',
    name: 'Business',
    title: 'Robotics Business',
    description: 'Explore the entrepreneurial opportunities in the robotics industry',
    color: 'green',
    icon: 'chart',
    units: [
      {
        id: 'market-analysis',
        title: 'Market Analysis',
        description: 'Understanding the robotics market and opportunities',
        difficulty: 'Beginner',
        lessonCount: 6,
        lessons: [
          {
            id: 'robotics-industry',
            title: 'The Robotics Industry Today',
            description: 'Overview of the current robotics market and trends',
            readTime: '9 min read',
            difficulty: 'Beginner',
            order: 1,
            content: `# The Robotics Industry Today

## Market Overview

The robotics industry is experiencing unprecedented growth, with applications expanding from manufacturing into healthcare, agriculture, transportation, and consumer markets.

## Key Market Segments

### Industrial Robotics
- Manufacturing automation
- Assembly line robots
- Welding and painting robots
- Quality control systems

### Service Robotics
- Healthcare robots (surgical, therapy, elderly care)
- Cleaning robots (Roomba, commercial cleaners)
- Security and surveillance robots
- Delivery and logistics robots

### Consumer Robotics
- Entertainment robots (toys, pets)
- Educational robots
- Home automation systems
- Personal assistants

### Military & Defense
- Unmanned aerial vehicles (drones)
- Bomb disposal robots
- Reconnaissance systems
- Autonomous military vehicles

## Market Trends

### Artificial Intelligence Integration
Robots are becoming smarter with AI and machine learning capabilities, enabling them to adapt to new situations and learn from experience.

### Collaborative Robots (Cobots)
Designed to work alongside humans safely, cobots are revolutionizing manufacturing and service industries.

### Autonomous Vehicles
Self-driving cars represent one of the largest potential markets for robotics technology.

### Internet of Things (IoT)
Connected robots that can communicate with other devices and systems.

## Market Statistics

- Global robotics market size: Over $150 billion
- Expected annual growth: 15-25%
- Fastest growing segments: Healthcare, agriculture, logistics
- Major markets: Asia-Pacific, North America, Europe

## Opportunities for Entrepreneurs

1. **Niche Applications**: Specialized robots for specific industries
2. **Software Solutions**: AI and control software for existing robots
3. **Accessories & Components**: Sensors, actuators, and specialized parts
4. **Services**: Robot maintenance, training, and consulting
5. **Integration**: Helping businesses adopt robotic solutions

The robotics industry offers tremendous opportunities for innovation and entrepreneurship!`
          }
        ]
      },
      {
        id: 'startup-fundamentals',
        title: 'Startup Fundamentals',
        description: 'Learn how to start a robotics company',
        difficulty: 'Intermediate',
        lessonCount: 9,
        lessons: [
          {
            id: 'business-planning',
            title: 'Creating a Business Plan',
            description: 'How to plan and structure your robotics startup',
            readTime: '12 min read',
            difficulty: 'Intermediate',
            order: 1,
            content: `# Creating a Business Plan

## Why You Need a Business Plan

A business plan is your roadmap to success. It helps you think through your idea, identify potential challenges, and communicate your vision to investors and partners.

## Key Components of a Robotics Business Plan

### Executive Summary
A brief overview of your entire plan:
- Your robot solution and target market
- Competitive advantages
- Financial projections
- Funding requirements

### Problem Statement
Clearly define the problem your robot solves:
- Who has this problem?
- How big is the problem?
- Current solutions and their limitations
- Why now is the right time for your solution

### Solution Description
Detail your robotic solution:
- Technical specifications
- Key features and benefits
- Intellectual property considerations
- Development timeline

### Market Analysis
Understanding your market:
- Total addressable market size
- Target customer segments
- Market trends and growth projections
- Competitive landscape analysis

### Business Model
How you'll make money:
- Revenue streams (hardware sales, software licenses, services)
- Pricing strategy
- Cost structure
- Unit economics

### Marketing & Sales Strategy
How you'll reach customers:
- Customer acquisition channels
- Sales process and team
- Marketing budget and tactics
- Partnership opportunities

### Operations Plan
How you'll build and deliver:
- Manufacturing strategy
- Supply chain management
- Quality control processes
- Scalability planning

### Financial Projections
Your financial roadmap:
- Revenue forecasts (3-5 years)
- Expense projections
- Cash flow analysis
- Break-even analysis
- Funding requirements

## Tips for Robotics Startups

### Start Small
Begin with a minimum viable product (MVP) to test your concept and gather feedback.

### Focus on Real Problems
Ensure your robot solves a genuine problem that people are willing to pay for.

### Consider Regulations
Robotics often involves safety regulations - factor these into your timeline and costs.

### Build a Strong Team
Robotics requires diverse skills - engineering, software, business, and design.

### Plan for Iterations
Expect multiple design cycles - build learning and improvement into your timeline.

A well-thought-out business plan increases your chances of success and helps secure funding for your robotics venture!`
          }
        ]
      }
    ]
  }
];
